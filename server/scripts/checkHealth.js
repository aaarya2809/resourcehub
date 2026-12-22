import { once } from 'node:events'
import dotenv from 'dotenv'
import { createApp } from '../src/app.js'
import { readConfig } from '../src/config/env.js'
import { connectDatabase, disconnectDatabase } from '../src/config/db.js'

dotenv.config({ quiet: true })
let server
try {
  const { origin, uri, auth } = readConfig(process.env)
  const database = await connectDatabase(uri)
  server = createApp({ origin, database, auth }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/health')
  const { data } = await response.json()
  if (response.status !== 200 || data.status !== 'ok' || data.database !== (uri ? 'connected' : 'unconfigured')) throw Error()
  console.log('GET /api/health 200, database:', data.database)
} catch (error) {
  console.error(error.code === 'EPERM' && error.syscall === 'listen'
    ? 'Health check blocked: local listener denied (EPERM).'
    : 'Health check failed. Check configuration, local networking and Atlas access.')
  process.exitCode = 1
} finally {
  server?.close()
  await disconnectDatabase()
}
