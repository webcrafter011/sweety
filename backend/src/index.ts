import { app } from './app.js'
import { initialize } from './config/db.js'
import { port } from './config/env.js'

await initialize()
app.listen(port, () => console.log(`Sweety API listening on port ${port}`))
