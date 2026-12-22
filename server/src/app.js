import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { errorHandler } from './middleware/errorHandler.js'

export function createApp({ origin, database = () => 'unconfigured' }) {
  const app = express()
  app.use(helmet())
  app.use(cors({ origin: [origin], credentials: true }))
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())
  app.get('/api/health', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({ success: true, data: { status: 'ok', database: database() } })
  })
  app.use((_req, _res, next) => next(Object.assign(Error(), { status: 404 })))
  app.use(errorHandler)
  return app
}
