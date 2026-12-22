import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { beforeAll, afterAll } from 'vitest'
import { readConfig } from '../src/config/env.js'

export function isolatedSuite() {
  const dbName = 'test_' + randomBytes(12).toString('hex')
  const connection = mongoose.createConnection()
  const config = readConfig({ NODE_ENV: 'test', JWT_SECRET: randomBytes(32).toString('hex') })
  let instance
  beforeAll(async () => {
    instance = await MongoMemoryServer.create({ instance: { ip: '127.0.0.1', dbName } })
    const uri = instance.getUri(dbName)
    if (uri !== 'mongodb://127.0.0.1:' + instance.instanceInfo.port + '/' + dbName) throw Error('Unsafe database')
    await connection.openUri(uri, { directConnection: true })
    if (connection.name !== dbName || connection.host !== '127.0.0.1') throw Error('Unexpected connection')
  })
  afterAll(async () => {
    try { await connection.close() } finally { await instance?.stop() }
  })
  return { ...config, connection }
}
