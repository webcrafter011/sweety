import { Router, type RequestHandler } from 'express'
import { db } from './config/db.js'

export const care = Router()

export const patientOnly: RequestHandler = (_req, res, next) => {
  if (res.locals.user.role !== 'patient') {
    return res.status(403).json({ error: 'Only patients can change their readings or sharing.' })
  }
  next()
}

export function isId(id: unknown): id is string {
  return typeof id === 'string' && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id)
}

care.get('/', async (_req, res) => {
  const { id, role } = res.locals.user
  const query =
    role === 'doctor'
      ? 'SELECT id, name FROM users JOIN assignments ON patient_id = id WHERE doctor_id = $1'
      : 'SELECT id, name FROM users JOIN assignments ON doctor_id = id WHERE patient_id = $1'
  const { rows } = await db.query(query + ' ORDER BY name, id', [id])
  res.json(rows)
})

care.post('/', patientOnly, async (req, res) => {
  const code = req.body.doctorId
  if (!isId(code)) return res.status(400).json({ error: 'Enter a valid doctor code.' })

  const { rowCount } = await db.query(
    `INSERT INTO assignments (patient_id, doctor_id)
     SELECT $1, id FROM users WHERE id = $2 AND role = 'doctor'
     ON CONFLICT DO NOTHING`,
    [res.locals.user.id, code],
  )
  if (!rowCount) {
    return res.status(409).json({ error: 'Doctor not found or already connected.' })
  }
  res.sendStatus(204)
})

care.delete('/:id', patientOnly, async (req, res) => {
  if (!isId(req.params.id)) return res.status(400).json({ error: 'Invalid doctor code.' })
  await db.query('DELETE FROM assignments WHERE patient_id = $1 AND doctor_id = $2', [
    res.locals.user.id,
    req.params.id,
  ])
  res.sendStatus(204)
})
