import { rateLimit } from 'express-rate-limit'

const attemptLimit = skipSuccessfulRequests => rateLimit({
  windowMs: 15 * 60 * 1000, limit: 5, skipSuccessfulRequests,
  handler: (_req, _res, next) => next({ status: 429 })
})

export const loginLimit = () => attemptLimit(true)
export const registrationLimit = () => attemptLimit(false)
