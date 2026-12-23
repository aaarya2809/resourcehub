import { pathToFileURL } from 'node:url'
import mongoose from 'mongoose'
import { resourceModel } from '../models/Resource.js'

export const target = 'mongodb://127.0.0.1:27017/resourcehub_dev'
export function checkTarget(uri, environment, confirmed) {
  if (environment === 'production' || !confirmed || uri !== target) throw Error('Unsafe seed target')
}

const samples = [
  ['01', 'Innovation Meeting Room', 'Meeting Room', 'Juniper Hall', 8, ['Whiteboard', 'Display']],
  ['02', 'Conference Room A', 'Meeting Room', 'Maple House', 16, ['Projector', 'Microphones']],
  ['03', 'Discussion Room B', 'Meeting Room', 'Maple House', 4, ['Display']],
  ['04', 'Material Testing Machine', 'Lab Equipment', 'Quartz Lab', 1, ['Sample clamps']],
  ['05', 'Electronics Testing Station', 'Lab Equipment', 'Quartz Lab', 2, ['Oscilloscope']],
  ['06', '3D Printer', 'Lab Equipment', 'Forge Annex', 1, ['Enclosure']],
  ['07', 'Collaborative Workspace', 'Workspace', 'Juniper Hall', 12, ['Shared desks']],
  ['08', 'Individual Workstation', 'Workspace', 'Cedar Wing', 1, ['Monitor']],
  ['09', 'Training Workspace', 'Workspace', 'Cedar Wing', 24, ['Projector', 'Whiteboard']]
]

export async function seedSamples(connection) {
  const isolated = process.env.NODE_ENV === 'test' && /^test_[a-f0-9]{24}$/.test(connection.name)
  if (connection.host !== '127.0.0.1' || process.env.NODE_ENV === 'production' ||
      (!isolated && (connection.name !== 'resourcehub_dev' || connection.port !== 27017))) {
    throw Error('Unexpected seed connection')
  }
  const Resource = resourceModel(connection)
  for (const [suffix, name, category, location, capacity, amenities] of samples) {
    const now = new Date()
    const record = new Resource({
      _id: 'f300000000000000000000'+suffix, name, category, location, capacity, amenities,
      description: name+' in '+location+' with '+amenities.join(' and ')+'.',
      createdAt: now, updatedAt: now
    })
    await record.validate()
    await Resource.collection.updateOne({ _id: record._id }, { $setOnInsert: record.toObject() }, { upsert: true })
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const connection = mongoose.createConnection()
  try {
    checkTarget(target, process.env.NODE_ENV, process.argv.length === 3 && process.argv[2] === '--confirm')
    await connection.openUri(target, { directConnection: true })
    await seedSamples(connection)
    console.log('Local samples checked. Existing records preserved.')
  } catch {
    console.error('Seed refused or failed. Check confirmation and local development database.')
    process.exitCode = 1
  } finally {
    await connection.close()
  }
}
