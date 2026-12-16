import express, { type ErrorRequestHandler } from 'express'
import { auth, requireUser } from './auth.js'
import { readings } from './readings.js'
import { reports } from './reports.js'
import { care, patientOnly } from './care.js'

export const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '8kb' }))
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  if (['POST', 'PUT'].includes(req.method) && req.path !== '/logout' && !req.body) {
    return res.status(400).json({ error: 'A JSON body is required.' })
  }
  next()
})
app.use('/api', auth)
app.use('/api/care', requireUser, care)
app.use('/api/readings', requireUser, patientOnly, readings)
app.get('/api/reports', requireUser, reports)

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error.status === 400 || error.status === 413) {
    return res.status(error.status).json({ error: 'Invalid request body.' })
  }
  console.error('Request failed', error.code || error.name)
  res.status(500).json({ error: 'Something went wrong. Please try again.' })
}

app.use(handleError)
