import bcrypt from 'bcrypt'
import { validationResult } from 'express-validator'
import { credentials } from '../validators/authValidators.js'

export async function register(User, { name, email, password }, role = 'user') {
  await User.init()
  const passwordHash = await bcrypt.hash(password, 12)
  try {
    return await User.create({ name: name.trim(), email: email.trim().toLowerCase(), passwordHash, role })
  } catch (error) {
    if (error.code === 11000) throw Object.assign(Error('Account exists'), { status: 409 })
    throw error
  }
}

export async function seedAdmin(User, { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD }) {
  const req = { body: { name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD } }
  await credentials(true).run(req)
  if (!validationResult(req).isEmpty()) throw Error('Missing or invalid admin settings')
  return register(User, req.body, 'admin')
}
