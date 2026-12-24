import { Router } from 'express'
import { authenticate, database } from '../middleware/authMiddleware.js'
import { handleBooking } from '../controllers/bookingController.js'

export function bookingRoutes() {
  const routes = Router()
  routes.use(database, authenticate)
  routes.post('/', handleBooking('create'))
  routes.get('/', handleBooking('list'))
  routes.get('/:id', handleBooking('detail'))
  routes.patch('/:id/cancel', handleBooking('cancel'))
  return routes
}
