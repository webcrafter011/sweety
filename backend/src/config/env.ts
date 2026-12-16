import dotenv from 'dotenv'

dotenv.config({ quiet: true })

export const port = Number(process.env.PORT || 4000)
export const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379'
export const timeZone = process.env.APP_TIMEZONE || 'Asia/Kolkata'

export function today() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}
