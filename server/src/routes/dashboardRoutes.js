import { Router } from 'express'
import { authenticate, database } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { dashboard, report } from '../controllers/dashboardController.js'

export function dashboardRoutes() {
  const routes = Router()
  routes.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  }, database, authenticate)
  const admin = requireRole('admin')
  routes.get('/me', dashboard('me'))
  routes.get('/admin', admin, dashboard('admin'))
  routes.get('/reports', admin, report(false))
  routes.get('/reports.csv', admin, report(true))
  return routes
}
