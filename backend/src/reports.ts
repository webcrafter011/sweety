import type { RequestHandler } from 'express'
import { db } from './config/db.js'
import { today } from './config/env.js'
import { validDate } from './readings.js'
import { isId } from './care.js'
import { cachedReport } from './cache.js'

interface Reading {
  id: string
  date: string
  slot: number
  value: number
}

function summary(from: string, to: string, readings: Reading[]) {
  const values = readings.map((reading) => reading.value)
  const count = values.length
  const sum = values.reduce((total, value) => total + value, 0)
  return {
    from,
    to,
    count,
    highest: count ? Math.max(...values) : null,
    lowest: count ? Math.min(...values) : null,
    average: count ? Math.round((sum * 10) / count) / 10 : null,
    readings,
  }
}

export async function buildReports(userId: string, date: string) {
  const start = date.slice(0, 8) + '01'
  const lastDay = new Date(start)
  lastDay.setUTCDate(0)
  const previousEnd = lastDay.toISOString().slice(0, 10)
  const previousStart = previousEnd.slice(0, 8) + '01'

  // At most two calendar months, four slots per day.
  const { rows } = await db.query<Reading>(
    `SELECT id, day::text AS date, slot, value FROM readings
     WHERE user_id = $1 AND day BETWEEN $2 AND $3 ORDER BY day, slot`,
    [userId, previousStart, date],
  )
  return {
    daily: summary(
      date,
      date,
      rows.filter((row) => row.date === date),
    ),
    monthToDate: summary(
      start,
      date,
      rows.filter((row) => row.date >= start),
    ),
    monthly: summary(
      previousStart,
      previousEnd,
      rows.filter((row) => row.date < start),
    ),
  }
}

export const reports: RequestHandler = async (req, res) => {
  const { date } = req.query
  if (!validDate(date) || date > today()) {
    return res.status(400).json({ error: 'Choose a valid date up to today.' })
  }
  const { id, role } = res.locals.user
  const patientId = role === 'doctor' ? req.query.patientId : id
  let version = res.locals.user.report_version
  if (!isId(patientId)) return res.status(400).json({ error: 'Select a patient.' })
  if (role === 'doctor') {
    const access = await db.query(
      `SELECT report_version FROM assignments JOIN users ON patient_id = users.id
       WHERE patient_id = $1 AND doctor_id = $2`,
      [patientId, id],
    )
    if (!access.rowCount) return res.status(403).json({ error: 'This report is not shared with you.' })
    version = access.rows[0].report_version
  }
  res.json(await cachedReport(patientId, version, date, () => buildReports(patientId, date)))
}
