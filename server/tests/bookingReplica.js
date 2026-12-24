import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import { MongoMemoryReplSet } from 'mongodb-memory-server'
import { beforeAll, afterAll } from 'vitest'
import { readConfig } from '../src/config/env.js'

export function bookingReplica() {
  const connection = mongoose.createConnection()
  const name = 'test_' + randomBytes(10).toString('hex')
  const replica = new MongoMemoryReplSet({ replSet: { count: 1, name, ip: '127.0.0.1', storageEngine: 'wiredTiger' } })
  afterAll(async () => {
    try { await connection.close() } finally { await replica.stop() }
  })
  beforeAll(async () => {
    await replica.start()
    await replica.waitUntilRunning()
    const port = replica.servers[0].instanceInfo.port
    const uri = replica.getUri(name)
    if (uri !== 'mongodb://127.0.0.1:' + port + '/' + name + '?replicaSet=' + name) throw Error('Unsafe replica')
    await connection.openUri(uri, { directConnection: true })
  })
  return { ...readConfig({ NODE_ENV: 'test', JWT_SECRET: randomBytes(32).toString('hex') }), connection }
}
