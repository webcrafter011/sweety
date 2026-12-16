import { Router, type Request, type Response } from 'express'
import { db } from './config/db.js'
import { today } from './config/env.js'
import { isId } from './care.js'
import { invalidate } from './cache.js'

export const readings = Router()
const slots = ['Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner']
const fields = 'id, day::text AS date, slot, value'

export function validDate(date: unknown): date is string {
  if (typeof date !== 'string' || !/^[1-9]\d{3}-\d\d-\d\d$/.test(date)) return false
  const parsed = new Date(date)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(date)
}

function validate({ date, slot, value }: Record<string, unknown>) {
  if (!validDate(date)) return 'Choose a valid date.'
  if (date > today()) return 'Date cannot be in the future.'
  if (typeof slot !== 'number' || !slots[slot]) return 'Choose a time slot.'
  if (value == null || value === '') return 'Please enter a glucose value.'
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 40 || value > 600) {
    return 'Enter a whole number between 40 and 600 mg/dl.'
  }
}

readings.get('/', async (req, res) => {
  const page = Number(req.query.page ?? 1)
  const limit = Number(req.query.limit ?? 20)
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    page > 10000000 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    return res.status(400).json({ error: 'Choose a positive page and a limit from 1 to 100.' })
  }
  const { rows } = await db.query(
    `SELECT ${fields} FROM readings WHERE user_id = $1
     ORDER BY day DESC, slot LIMIT $2 OFFSET $3`,
    [res.locals.user.id, limit + 1, (page - 1) * limit],
  )
  res.json({ readings: rows.slice(0, limit), page, limit, hasMore: rows.length > limit })
})

readings.param('id', (_req, res, next, id) => {
  if (!isId(id)) {
    return res.status(400).json({ error: 'Invalid reading ID.' })
  }
  next()
})

readings.post('/', save)
readings.put('/:id', save)

async function save(req: Request, res: Response) {
  const error = validate(req.body)
  if (error) return res.status(400).json({ error })

  const { date, slot, value } = req.body
  const userId = res.locals.user.id
  const id = req.params.id
  try {
    const { rows } = id
      ? await db.query(
          `UPDATE readings SET day = $2, slot = $3, value = $4
           WHERE user_id = $1 AND id = $5 RETURNING ${fields}`,
          [userId, date, slot, value, id],
        )
      : await db.query(
          `INSERT INTO readings (user_id, day, slot, value) VALUES ($1, $2, $3, $4)
           RETURNING ${fields}`,
          [userId, date, slot, value],
        )
    if (!rows.length) return res.status(404).json({ error: 'Reading not found.' })
    await invalidate(userId)
    res.status(id ? 200 : 201).json(rows[0])
  } catch (err) {
    if (!(err instanceof Error && 'code' in err && err.code === '23505')) throw err
    const { rows } = await db.query('SELECT slot FROM readings WHERE user_id = $1 AND day = $2', [
      userId,
      date,
    ])
    const full = rows.length === 4 && !id
    res.status(409).json({
      error: full
        ? 'You can add only 4 readings per day.'
        : `Already recorded for ${slots[slot]} on this date.`,
    })
  }
}

readings.delete('/:id', async (req, res) => {
  const { rowCount } = await db.query('DELETE FROM readings WHERE user_id = $1 AND id = $2', [
    res.locals.user.id,
    req.params.id,
  ])
  if (!rowCount) return res.status(404).json({ error: 'Reading not found.' })
  await invalidate(res.locals.user.id)
  res.sendStatus(204)
})
