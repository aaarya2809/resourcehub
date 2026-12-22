import mongoose from 'mongoose'
import { userModel } from '../models/User.js'
import { cookie, subject } from '../utils/tokenUtils.js'

export function database(req, _res, next) {
  const connection = req.app.locals.session.connection ?? mongoose.connection
  if (connection.readyState !== 1) return next({ status: 503 })
  req.User = userModel(connection)
  next()
}

export async function authenticate(req, _res, next) {
  let id
  try {
    id = subject(req.cookies[cookie], req.app.locals.session.auth)
  } catch {
    return next({ status: 401 })
  }
  req.user = await req.User.findById(id)
  if (!req.user) return next({ status: 401 })
  next()
}
