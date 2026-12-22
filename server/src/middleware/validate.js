import { validationResult } from 'express-validator'

export function validate(req, _res, next) {
  if (!validationResult(req).isEmpty() || !req.body || Array.isArray(req.body)) return next({ status: 400 })
  next()
}
