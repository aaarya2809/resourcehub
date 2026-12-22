import { randomBytes } from 'node:crypto'
import { expect, test } from 'vitest'
import { readConfig } from '../src/config/env.js'
import { credentials } from '../src/validators/authValidators.js'
import { issue, subject, options } from '../src/utils/tokenUtils.js'
import { csrf } from '../src/middleware/csrf.js'
import { requireRole } from '../src/middleware/roleMiddleware.js'
import { database } from '../src/middleware/authMiddleware.js'
import jwt from 'jsonwebtoken'

const secret = randomBytes(32).toString('hex')
const { auth, origin } = readConfig({ JWT_SECRET: secret })
const id = randomBytes(12).toString('hex')

test('signing configuration and session lifetime', () => {
  expect(() => readConfig({})).toThrow()
  expect(() => readConfig({ JWT_SECRET: secret, JWT_EXPIRES_IN: '2h' })).toThrow()
  const token = issue(id, auth)
  expect(subject(token, auth)).toBe(id)
  const { exp, iat } = jwt.decode(token)
  expect(exp - iat).toBe(3600)
  expect(options({ ...auth, secure: true })).toEqual({ path: '/', secure: true, httpOnly: true, sameSite: 'lax' })
})

test('invalid, missing, expired and wrong algorithm tokens fail', () => {
  for (const token of [undefined, 'invalid', jwt.sign({ sub: id }, secret, { expiresIn: -1 }),
    jwt.sign({ sub: id }, secret, { algorithm: 'HS384', expiresIn: 60 })]) {
    expect(() => subject(token, auth)).toThrow()
  }
})

test('normalizes signup without trimming passwords and rejects extra fields', async () => {
  const body = { name: ' Alex ', email: ' A@example.org ', password: ' sample pass ' }
  expect((await credentials(true).run({ body })).isEmpty()).toBe(true)
  expect(body).toEqual({ name: 'Alex', email: 'a@example.org', password: ' sample pass ' })
  for (const extra of [{ role: 'admin' }, { passwordHash: 'x' }, { email: {} }, { password: '界'.repeat(25) }]) {
    expect((await credentials(true).run({ body: { ...body, ...extra } })).isEmpty()).toBe(false)
  }
})

test('exact origin, custom header and JSON are mandatory', () => {
  const headers = { Origin: origin, 'X-ResourceHub-Request': '1' }
  function check(values, json = true) {
    let status
    csrf({ method: 'POST', app: { locals: { session: { origin } } },
      get: key => values[key], is: () => json }, { set() {} }, error => { status = error?.status ?? 200 })
    return status
  }
  expect(check(headers)).toBe(200)
  expect(check({ Origin: origin })).toBe(403)
  expect(check({ ...headers, Origin: undefined })).toBe(403)
  expect(check({ ...headers, Origin: origin + '.invalid' })).toBe(403)
  expect(check(headers, false)).toBe(415)
})

test('role and offline database guards fail closed', () => {
  const guard = requireRole('admin')
  const status = error => error?.status ?? 200
  expect(guard({}, null, status)).toBe(401)
  expect(guard({ user: { role: 'user' } }, null, status)).toBe(403)
  expect(database({ app: { locals: { session: { connection: { readyState: 0 } } } } }, null, status)).toBe(503)
})
