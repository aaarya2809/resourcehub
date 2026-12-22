import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { expect, test } from 'vitest'
import { createApp } from '../src/app.js'

// Exercise Express routing without binding a port. Supertest covers real HTTP.
function dispatch(url, origin) {
  const req = new IncomingMessage(new Socket())
  req.method = 'GET'
  req.url = url
  req.headers.origin = origin
  const res = new ServerResponse(req)
  return new Promise(resolve => {
    res.end = body => resolve({ status: res.statusCode, headers: res.getHeaders(), body: JSON.parse(body) })
    createApp({ origin: 'http://localhost:5173' })(req, res)
  })
}

test('health response and allowed origin', async () => {
  const result = await dispatch('/api/health', 'http://localhost:5173')
  expect(result.status).toBe(200)
  expect(result.body.data).toEqual({ status: 'ok', database: 'unconfigured' })
  expect(result.headers['access-control-allow-origin']).toBe('http://localhost:5173')
})

test('unknown path and untrusted origin', async () => {
  const result = await dispatch('/missing', 'https://example.org')
  expect(result.status).toBe(404)
  expect(result.body.message).toBe('Route not found')
  expect(result.headers['access-control-allow-origin']).toBeUndefined()
})
