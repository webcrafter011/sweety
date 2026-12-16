import { Redis } from 'ioredis'
import { redisUrl } from './config/env.js'

export const cache = new Redis(redisUrl, {
  enableOfflineQueue: false,
  commandTimeout: 500,
  retryStrategy: () => 5000,
})
cache.on('error', () => console.warn('Report cache unavailable, using PostgreSQL.'))

function key(patientId: string) {
  return 'sweety:report:' + patientId
}

export async function invalidate(patientId: string) {
  await cache.del(key(patientId)).catch(() => {})
}

// Keep one report bundle per patient. PostgreSQL rotates the version on every
// mutation, so a slow request or a missed DEL cannot bring old results back.
export async function cachedReport(
  patientId: string,
  version: string,
  date: string,
  build: () => Promise<object>,
) {
  const saved = await cache.get(key(patientId)).catch(() => null)
  if (saved) {
    try {
      const entry = JSON.parse(saved)
      if (entry.version === version && entry.date === date) return entry.report
    } catch {
      // Replace an unreadable cache entry with a fresh report below.
    }
  }

  const report = await build()
  const entry = JSON.stringify({ version, date, report })
  await cache.set(key(patientId), entry, 'EX', 300).catch(() => {})
  return report
}
