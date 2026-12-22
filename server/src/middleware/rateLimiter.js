import { rateLimit } from 'express-rate-limit'

export const loginLimit = () => rateLimit({
  windowMs: 15 * 60 * 1000, limit: 5, skipSuccessfulRequests: true,
  handler: (_req, _res, next) => next({ status: 429 })
})
