import { initialize } from './config/db.js'
import { startReminders } from './reminders.js'
import { timeZone } from './config/env.js'

await initialize()
await startReminders()
console.log(`Sweety reminders scheduled at 21:00 (${timeZone})`)
