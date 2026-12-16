import { Pool } from 'pg'
import { readFile } from 'node:fs/promises'
import './env.js'

// pg also supports the individual PGHOST, PGUSER, ... settings in .env.
export const db = new Pool({ connectionString: process.env.DATABASE_URL })

export async function initialize() {
  const sql = await readFile(new URL('../../schema.sql', import.meta.url), 'utf8')
  await db.query(sql)
}
