import { expect, test } from 'vitest'
import request from 'supertest'
import { createApp } from '../src/app.js'
import { readConfig } from '../src/config/env.js'

const origin = 'http://localhost:5173'
const app = createApp({ origin })

test('health reports liveness independently of Atlas', async () => {
  await request(app).get('/api/health').set('Origin', origin)
    .expect('Access-Control-Allow-Origin', origin)
    .expect(200, { success: true, data: { status: 'ok', database: 'unconfigured' } })
})

test('other origins get no CORS grant', async () => {
  const res = await request(app).get('/api/health').set('Origin', 'https://example.org')
  expect(res.headers['access-control-allow-origin']).toBeUndefined()
})

test('unknown routes return JSON', async () => {
  await request(app).get('/missing').expect(404, { success: false, message: 'Route not found' })
})

test('reject invalid settings', () => {
  for (const env of [{ PORT: '0' }, { CLIENT_URL: '*' }, { MONGODB_URI: 'invalid' }, { NODE_ENV: 'production', CLIENT_URL: origin }]) {
    expect(() => readConfig(env)).toThrow()
  }
})
