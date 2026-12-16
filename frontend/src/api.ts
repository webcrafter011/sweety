export interface User {
  role: 'patient' | 'doctor'
  name: string
  email: string
  id: string
  today: string
}

export interface Reading {
  id: string
  date: string
  slot: number
  value: number
}

export interface Report {
  count: number
  average: number | null
  highest: number | null
  lowest: number | null
  from: string
  to: string
  readings: Reading[]
}

export const slots = ['Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner']

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export async function api<T = void>(path: string, method = 'GET', body?: object): Promise<T> {
  const response = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = response.headers.get('Content-Type')?.includes('application/json')
  const data = json ? await response.json() : undefined
  if (response.status === 401 && path !== '/login') window.dispatchEvent(new Event('signed-out'))
  if (!response.ok) throw new Error(data?.error || 'Cannot reach Sweety. Please try again.')
  return data
}
