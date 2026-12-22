import bcrypt from 'bcrypt'
import { randomBytes } from 'node:crypto'
import { register } from '../services/authService.js'
import { cookie, issue, options } from '../utils/tokenUtils.js'

const dummy = bcrypt.hash(randomBytes(32).toString('hex'), 12)

export function profile({ user }, res) {
  const { id, name, email, role } = user
  res.json({ success: true, data: { id, name, email, role } })
}

export async function signup(req, res) {
  req.user = await register(req.User, req.body)
  profile(req, res.status(201))
}

export async function login(req, res, next) {
  const user = await req.User.findOne({ email: req.body.email }).select('+passwordHash')
  const matches = await bcrypt.compare(req.body.password, user?.passwordHash ?? await dummy)
  if (!matches || !user) return next({ status: 401 })
  const { auth } = req.app.locals.session
  res.cookie(cookie, issue(user.id, auth), { ...options(auth), maxAge: auth.seconds * 1000 })
  profile({ user }, res)
}

export function logout(req, res, next) {
  if (!req.body || Array.isArray(req.body) || Object.keys(req.body).length) return next({ status: 400 })
  res.clearCookie(cookie, options(req.app.locals.session.auth)).json({ success: true })
}
