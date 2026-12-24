import express from 'express'
import { dashboardRoutes } from './routes/dashboardRoutes.js'
import { bookingRoutes } from './routes/bookingRoutes.js'
import { resourceRoutes } from './routes/resourceRoutes.js'
import { csrf } from './middleware/csrf.js'
import { authRoutes } from './routes/authRoutes.js'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { errorHandler } from './middleware/errorHandler.js'

export function createApp({ origin, auth, connection, database = () => 'unconfigured' }) {
  const app = express()
  if (auth) app.locals.session = { auth, connection, origin }
  app.use(helmet())
  app.use(cors({ origin: [origin], credentials: true }))
  if (auth) app.use(['/api/auth', '/api/resources', '/api/bookings', '/api/dashboard'], csrf)
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())
  if (auth) app.use('/api/auth', authRoutes())
  if (auth) app.use('/api/resources', resourceRoutes())
  if (auth) app.use('/api/bookings', bookingRoutes())
  if (auth) app.use('/api/dashboard', dashboardRoutes())
  app.get('/api/health', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({ success: true, data: { status: 'ok', database: database() } })
  })
  app.use((_req, _res, next) => next(Object.assign(Error(), { status: 404 })))
  app.use(errorHandler)
  return app
}
