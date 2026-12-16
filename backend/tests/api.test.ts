import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import type { Server } from 'node:http'
import { app } from '../src/app.js'
import { db, initialize } from '../src/config/db.js'
import { cache } from '../src/cache.js'

const schema = 'sweety_test_' + randomUUID().replaceAll('-', '')
process.env.PGOPTIONS = '-c search_path=' + schema

let server: Server
let base: string
const domain = randomUUID() + '.test'

before(async () => {
  await db.query('CREATE SCHEMA ' + schema)
  const { rows } = await db.query('SELECT current_schema() AS name')
  assert.equal(rows[0].name, schema)
  await initialize()
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  const address = server.address()
  assert(address && typeof address !== 'string')
  base = `http://127.0.0.1:${address.port}/api`
})

after(async () => {
  server?.close()
  cache.disconnect()
  await db.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE')
  await db.end()
})

async function account(name: string, role = 'patient') {
  let cookie = ''
  const credentials = { name, role, email: name + '@' + domain, password: randomUUID() }

  async function call(path: string, method = 'GET', body?: object) {
    return fetch(base + path, {
      method,
      headers: { cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  }

  assert.equal((await call('/register', 'POST', credentials)).status, 201)
  const login = await call('/login', 'POST', credentials)
  assert.equal(login.status, 204)
  cookie = login.headers.get('set-cookie')!.split(';')[0]!
  return call
}

const reading = { date: '2024-01-01', slot: 0, value: 100 }

test('normalizes emails, rejects duplicate registrations and never sends back a password hash', async () => {
  const call = await account('login')
  const email = 'LOGIN@' + domain
  const credentials = { email, name: 'login', password: randomUUID() }
  const profile = await (await call('/me')).json()
  assert.equal(profile.email, email.toLowerCase())
  assert.equal('password_hash' in profile, false)
  assert.equal((await call('/register', 'POST', credentials)).status, 409)
  assert.equal((await call('/login', 'POST', credentials)).status, 401)
  const { rows } = await db.query('SELECT password_hash FROM users WHERE id = $1', [profile.id])
  assert.match(rows[0].password_hash, /^\$2[ab]\$/)
})

test('only the patient can grant and revoke read-only report access', async () => {
  const patient = await account('patient')
  const doctor = await account('doctor', 'doctor')
  const patientId = (await (await patient('/me')).json()).id
  const doctorId = (await (await doctor('/me')).json()).id
  const path = '/reports?date=' + reading.date + '&patientId=' + patientId
  await patient('/readings', 'POST', reading)
  assert.equal((await doctor(path)).status, 403)
  assert.equal((await doctor('/care', 'POST', { doctorId })).status, 403)
  assert.equal((await patient('/care', 'POST', { doctorId })).status, 204)
  assert.equal((await (await doctor('/care')).json())[0].id, patientId)
  assert.equal((await (await doctor(path)).json()).daily.count, 1)
  assert.equal((await doctor('/readings', 'POST', reading)).status, 403)
  await patient('/care/' + doctorId, 'DELETE')
  assert.equal((await doctor(path)).status, 403)
})

test('rejects impossible dates, invalid slots, missing values and non-integers', async () => {
  const call = await account('validation')
  for (const invalid of [
    { date: '2024-02-31' },
    { date: '2999-01-01' },
    { slot: 4 },
    { slot: -1 },
    { value: null },
    { value: 39 },
    { value: 601 },
    { value: 40.5 },
    { value: '99' },
  ]) {
    const response = await call('/readings', 'POST', { ...reading, ...invalid })
    assert.equal(response.status, 400, JSON.stringify(invalid))
  }
})

test('concurrent writes cannot duplicate slots and edits respect occupied slots', async () => {
  const call = await account('slots')
  const pair = await Promise.all([
    call('/readings', 'POST', reading),
    call('/readings', 'POST', reading),
  ])
  assert.deepEqual(pair.map((r) => r.status).sort(), [201, 409])
  const { id } = await pair.find((r) => r.ok)!.json()
  for (const slot of [1, 2, 3]) {
    assert.equal((await call('/readings', 'POST', { ...reading, slot })).status, 201)
  }
  assert.match((await (await call('/readings', 'POST', reading)).json()).error, /4 readings/)
  assert.equal((await call('/readings/' + id, 'PUT', { ...reading, slot: 2 })).status, 409)
  const last = await (await call('/readings?page=2&limit=2')).json()
  assert.deepEqual(
    last.readings.map((r: { slot: number }) => r.slot),
    [2, 3],
  )
  assert.equal(last.hasMore, false)
  assert.equal((await call('/readings?limit=-1')).status, 400)
})

test('reports cross January correctly, exclude later dates and refresh after edits and deletion', async () => {
  const call = await account('reports')
  const report = async () => (await call('/reports?date=2024-01-02')).json()
  assert.equal((await report()).daily.average, null)
  for (const [date, value] of [
    ['2023-12-31', 600],
    ['2024-01-01', 40],
    ['2024-01-03', 80],
  ]) {
    assert.equal((await call('/readings', 'POST', { ...reading, date, value })).status, 201)
  }
  const path =
    '/readings/' + (await (await call('/readings', 'POST', { ...reading, slot: 1 })).json()).id
  const updated = { ...reading, date: '2024-01-02', value: 111 }
  await call('/readings', 'POST', updated)
  await report()
  assert.equal((await call(path, 'PUT', { ...updated, slot: 1, value: 120 })).status, 200)
  const { daily, monthly, monthToDate } = await report()
  assert.equal(monthly.highest, 600)
  assert.equal(monthToDate.lowest, 40)
  assert.equal(monthToDate.average, 90.3)
  assert.equal(daily.count, 2)
  assert.equal((await call(path, 'DELETE')).status, 204)
  assert.equal((await report()).daily.average, 111)
})

test('a second patient cannot read or mutate private readings and logout revokes access', async () => {
  const owner = await account('owner')
  const other = await account('other')
  const { id } = await (await owner('/readings', 'POST', reading)).json()
  assert.deepEqual((await (await other('/readings')).json()).readings, [])
  assert.equal((await (await other('/reports?date=' + reading.date)).json()).daily.count, 0)
  assert.equal((await other('/readings/' + id, 'PUT', reading)).status, 404)
  assert.equal((await other('/readings/' + id, 'DELETE')).status, 404)
  await owner('/logout', 'POST', {})
  assert.equal((await owner('/me')).status, 401)
})
