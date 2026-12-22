import { test, expect } from 'vitest'
import { isolatedSuite } from './helpers.js'
import { readConfig } from '../src/config/env.js'

import { userModel } from '../src/models/User.js'
import { register, seedAdmin } from '../src/services/authService.js'
import bcrypt from 'bcrypt'

const suite = isolatedSuite()
const account = { name: ' Example ', email: 'Test@example.org', password: ' sample pass ' }
test('unique normalized email under contention, hidden hash and seed refusal', async () => {
  const User = userModel(suite.connection)
  const results = await Promise.allSettled([register(User, account), register(User, { ...account, email: 'test@example.org' })])
  expect(results.filter(r => r.reason?.status === 409)).toHaveLength(1)
  const user = await User.findOne({ email: 'test@example.org' })
  expect(user.passwordHash).toBeUndefined()
  const stored = await User.findById(user.id).select('+passwordHash')
  expect(await bcrypt.compare(account.password, stored.passwordHash)).toBe(true)
  await expect(seedAdmin(User, { ADMIN_NAME: account.name, ADMIN_EMAIL: account.email, ADMIN_PASSWORD: account.password })).rejects.toMatchObject({ status: 409 })
  expect((await User.findById(user.id)).role).toBe('user')
})
test('uses an isolated database and requires signing settings', () => {
  expect(suite.connection.name).toMatch(/^test_/)
  expect(() => readConfig({})).toThrow()
  expect(() => readConfig({ JWT_SECRET: suite.auth.secret, JWT_EXPIRES_IN: '0' })).toThrow()
})
