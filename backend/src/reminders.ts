import { Queue, Worker } from 'bullmq'
import { db } from './config/db.js'
import { redisUrl, timeZone, today } from './config/env.js'

export async function logReminders(day: string) {
  const { rows } = await db.query(
    `SELECT u.id FROM users u
     LEFT JOIN readings r ON r.user_id = u.id AND r.day = $1
     WHERE u.role = 'patient'
     GROUP BY u.id HAVING count(r.id) < 4`,
    [day],
  )

  for (const patient of rows) {
    console.log(`Reminder for ${patient.id.slice(0, 8)} on ${day}: daily log incomplete`)
  }
  return rows.length
}

export async function startReminders(queueName = 'sweety-reminders') {
  const connection = { url: redisUrl }
  const queue = new Queue(queueName, { connection })
  queue.on('error', (error) => console.error('Reminder scheduler:', error.message))

  await queue.upsertJobScheduler(
    'daily',
    { pattern: '0 21 * * *', tz: timeZone },
    {
      name: 'daily',
      opts: { removeOnComplete: 7, removeOnFail: 7, attempts: 3 },
    },
  )

  const worker = new Worker(queueName, () => logReminders(today()), { connection })
  worker.on('error', (error) => console.error('Reminder worker:', error.message))
  worker.on('failed', (_job, error) => console.error('Reminder failed:', error.message))
  return { queue, worker }
}
