import { beforeEach, test, expect } from 'vitest'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import { isolatedSuite } from './helpers.js'
import { createApp } from '../src/app.js'
import { userModel } from '../src/models/User.js'
import { database, authenticate } from '../src/middleware/authMiddleware.js'
import { requireRole } from '../src/middleware/roleMiddleware.js'
import { errorHandler } from '../src/middleware/errorHandler.js'
import express from 'express'
import cookieParser from 'cookie-parser'

const suite = isolatedSuite()
suite.auth.secure = true
let app
beforeEach(() => { app = createApp(suite) })
const post = (path, target = app) => request(target).post('/api/auth/' + path)
  .set('Origin', suite.origin).set('X-ResourceHub-Request', '1')
const login = { email: 'Member@example.org', password: 'sample password' }
const account = { ...login, name: 'Member' }

test('rejects unsafe writes and invalid credentials', async () => {
  await request(app).post('/api/auth/login').send(login).expect(403)
  await post('login').set('Origin', 'https://example.org').send(login).expect(403)
  await post('login').type('form').send(login).expect(415)
  for (const extra of [{ role: 'admin' }, { passwordHash: 'x' }, { x: 1 }, { password: 'short' },
    { password: '界'.repeat(25) }, { email: 'broken' }]) {
    const res = await post('register', createApp(suite)).send({ ...account, ...extra }).expect(400)
    expect(JSON.stringify(res.body)).not.toContain(login.password)
  }
})

test('profile, secure cookie, current roles, invalid sessions and logout', async () => {
  const created = await post('register').send(account).expect(201)
  const user = created.body.data
  expect(user).toEqual({ id: expect.any(String), name: 'Member', email: login.email.toLowerCase(), role: 'user' })
  await post('register').send({ ...account, email: user.email }).expect(409)
  const result = await post('login').send(login).expect(200)
  expect(result.body.data).toEqual(user)
  const header = result.headers['set-cookie'][0]
  for (const flag of ['HttpOnly', 'SameSite=Lax', 'Secure', 'Path=/', 'Max-Age=3600']) expect(header).toContain(flag)
  const cookie = header.split(';')[0]
  const me = () => request(app).get('/api/auth/me')
  await me().expect(401)
  await me().set('Cookie', 'resourcehub=invalid').expect(401)
  const expired = 'resourcehub=' + jwt.sign({ sub: user.id }, suite.auth.secret, { expiresIn: -5 })
  await me().set('Cookie', expired).expect(401)
  await me().set('Cookie', cookie).expect('Cache-Control', 'no-store').expect(200, result.body)

  const protectedApp = express()
  protectedApp.locals.session = suite
  protectedApp.get('/', cookieParser(), database, authenticate, requireRole('admin'), (_, res) => res.sendStatus(200))
  protectedApp.use(errorHandler)
  const admin = () => request(protectedApp).get('/')
  await admin().expect(401)
  await admin().set('Cookie', cookie).expect(403)
  await userModel(suite.connection).findByIdAndUpdate(user.id, { role: 'admin' })
  await admin().set('Cookie', cookie).expect(200)
  const cleared = await post('logout').set('Cookie', expired).send({}).expect(200)
  expect(cleared.headers['set-cookie'][0]).toMatch(/resourcehub=;.*1970/)
})

test('counts successful and invalid registrations independently of login', async () => {
  const member = { ...account, email: 'limited@example.org' }
  await post('register').send(member).expect(201)
  await post('register').send(member).expect(409)
  for (let i = 0; i < 3; i++) await post('register').send({}).expect(400)
  await post('register').send({}).expect(429, { success: false, message: 'Too many attempts' })
  await post('login').send({ email: member.email, password: member.password }).expect(200)
})

test('limits failed attempts', async () => {
  const attempt = () => post('login').send({ ...login, password: 'incorrect' })
  for (let i = 0; i < 5; i++) await attempt().expect(401, { success: false, message: 'Authentication failed' })
  await attempt().expect(429)
  await post('register').send({}).expect(400)
})
