import { body } from 'express-validator'

export function credentials(register = false) {
  const fields = register ? ['name', 'email', 'password'] : ['email', 'password']
  return body().custom(async value => {
    if (!value || Array.isArray(value) || Object.keys(value).length !== fields.length ||
        !fields.every(key => Object.hasOwn(value, key) && typeof value[key] === 'string')) {
      throw Error('Invalid fields')
    }
    if (register) {
      value.name = value.name.trim()
      if (!value.name || value.name.length > 80) throw Error('Invalid name')
    }
    value.email = value.email.trim().toLowerCase()
    const email = await body('email').isEmail().run({ body: value })
    if (!email.isEmpty()) throw Error('Invalid email')
    if (Array.from(value.password).length < 8 || Buffer.byteLength(value.password) > 72) {
      throw Error('Invalid password')
    }
  })
}
