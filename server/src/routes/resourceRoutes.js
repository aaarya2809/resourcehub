import { Router } from 'express'
import { handleBooking } from '../controllers/bookingController.js'
import { database, authenticate } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { validateResource } from '../middleware/validateResource.js'
import { handleResource } from '../controllers/resourceController.js'

export function resourceRoutes() {
  const routes = Router()
  const admin = requireRole('admin')
  routes.use(database, authenticate)
  routes.get('/:id/availability', handleBooking('availability'))
  routes.get('/', validateResource('list'), handleResource)
  routes.get('/:id', validateResource('detail'), handleResource)
  routes.post('/', admin, validateResource('create'), handleResource)
  routes.patch('/:id', admin, validateResource('edit'), handleResource)
  routes.patch('/:id/status', admin, validateResource('status'), handleResource)
  return routes
}
