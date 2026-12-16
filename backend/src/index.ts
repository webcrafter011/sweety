import { fileURLToPath } from 'node:url'
import express from 'express'
import { app } from './app.js'
import { initialize } from './config/db.js'
import { port } from './config/env.js'

await initialize()
app.use(express.static(fileURLToPath(new URL('../../frontend/dist', import.meta.url))))
app.listen(port, () => console.log(`Sweety API listening on port ${port}`))
