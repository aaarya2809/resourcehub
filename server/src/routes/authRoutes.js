import { Router } from 'express'
import { database, authenticate } from '../middleware/authMiddleware.js'
import { credentials } from '../validators/authValidators.js'
import { validate } from '../middleware/validate.js'
import { loginLimit, registrationLimit } from '../middleware/rateLimiter.js'
import { signup, login, logout, profile } from '../controllers/authController.js'

export function authRoutes() {
  const router = Router()
  router.post('/register', registrationLimit(), credentials(true), validate, database, signup)
  router.post('/login', loginLimit(), credentials(), validate, database, login)
  router.post('/logout', logout)
  router.get('/me', database, authenticate, profile)
  return router
}
