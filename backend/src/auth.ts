import { createHash, randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { Router, type RequestHandler } from 'express'
import { db } from './config/db.js'
import { today } from './config/env.js'

export const auth = Router()

function digest(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

auth.post('/register', async (req, res) => {
  const { name, email, password, role = 'patient' } = req.body
  if (role !== 'patient' && role !== 'doctor') {
    return res.status(400).json({ error: 'Select patient or doctor.' })
  }
  if (typeof name !== 'string' || !name.trim() || name.length > 80 || name.includes('\0')) {
    return res.status(400).json({ error: 'Enter your name (up to 80 characters).' })
  }
  if (
    typeof email !== 'string' ||
    email.length > 254 ||
    email.includes('\0') ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({ error: 'Enter a valid email address.' })
  }
  if (typeof password !== 'string' || password.length < 8 || bcrypt.truncates(password)) {
    return res
      .status(400)
      .json({ error: 'Use at least 8 characters and at most 72 bytes for your password.' })
  }

  const hash = await bcrypt.hash(password, 12)
  const account = await db.query(
    'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
    [name.trim(), email.trim().toLowerCase(), hash, role],
  )
  if (!account.rowCount) return res.status(409).json({ error: 'This email is already registered.' })
  res.sendStatus(201)
})

auth.post('/login', async (req, res) => {
  const { email, password } = req.body
  const {
    rows: [user],
  } = await db.query('SELECT id, password_hash FROM users WHERE email = $1', [
    typeof email === 'string' && !email.includes('\0') ? email.trim().toLowerCase() : '',
  ])
  if (
    !user ||
    typeof password !== 'string' ||
    bcrypt.truncates(password) ||
    !(await bcrypt.compare(password, user.password_hash))
  ) {
    return res.status(401).json({ error: 'Incorrect email or password.' })
  }

  const token = randomBytes(32).toString('hex')
  await db.query('DELETE FROM sessions WHERE expires_at <= now()')
  await db.query('INSERT INTO sessions (digest, user_id) VALUES ($1, $2)', [digest(token), user.id])
  res.cookie('sweety', token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: 7 * 86400000,
  })
  res.sendStatus(204)
})

export const requireUser: RequestHandler = async (req, res, next) => {
  const token = req.headers.cookie?.match(/(?:^|;\s*)sweety=([a-f0-9]{64})(?:;|$)/)?.[1]
  if (token) {
    res.locals.digest = digest(token)
    const { rows } = await db.query(
      `SELECT id, name, email, role, report_version FROM users JOIN sessions ON users.id = sessions.user_id
       WHERE digest = $1 AND expires_at > now()`,
      [res.locals.digest],
    )
    res.locals.user = rows[0]
  }
  if (!res.locals.user) return res.status(401).json({ error: 'Please sign in again.' })
  next()
}

auth.get('/me', requireUser, (_req, res) => {
  const { id, name, email, role } = res.locals.user
  res.json({ id, name, email, role, today: today() })
})

auth.post('/logout', requireUser, async (_req, res) => {
  await db.query('DELETE FROM sessions WHERE digest = $1', [res.locals.digest])
  res.clearCookie('sweety').sendStatus(204)
})
