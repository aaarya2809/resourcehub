import dotenv from 'dotenv'
import { createApp } from './app.js'
import { readConfig } from './config/env.js'
import { connectDatabase } from './config/db.js'

dotenv.config({ quiet: true })
try {
  const { port, origin, uri, auth } = readConfig(process.env)
  const database = await connectDatabase(uri)
  createApp({ origin, database, auth }).listen(port, (error) => {
    if (error) {
      console.error('Cannot listen on configured port')
      process.exit(1)
    }
    console.log('ResourceHub listening on port', port, 'Database:', database())
  })
} catch {
  console.error('Startup failed. Check environment settings and Atlas access.')
  process.exitCode = 1
}
