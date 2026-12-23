import { test, expect } from 'vitest'
import { isolatedSuite } from './helpers.js'
import { resourceModel } from '../src/models/Resource.js'
import { checkTarget, seedSamples, target } from '../src/scripts/seedResources.js'

const { connection } = isolatedSuite()

test('rejects unsafe or unconfirmed targets before connecting', () => {
  expect(() => checkTarget(target, 'production', true)).toThrow()
  expect(() => checkTarget(target, 'development', false)).toThrow()
  for (const uri of ['mongodb://example.org:27017/resourcehub_dev','mongodb://127.0.0.1:27017/other',target+'?replicaSet=x']) {
    expect(() => checkTarget(uri, 'development', true)).toThrow()
  }
  expect(() => checkTarget(target, 'development', true)).not.toThrow()
})

test('isolated second run leaves all edits and timestamps intact', async () => {
  await seedSamples(connection)
  const Resource = resourceModel(connection)
  expect(await Resource.countDocuments()).toBe(9)
  const row = await Resource.findOne({ name: '3D Printer' })
  row.name = 'Edited'
  row.isActive = false
  await row.save()
  await seedSamples(connection)
  expect(await Resource.countDocuments()).toBe(9)
  expect((await Resource.findById(row.id)).toObject()).toEqual(row.toObject())
})
