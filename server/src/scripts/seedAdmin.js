import 'dotenv/config'
import mongoose from 'mongoose'
import { readConfig } from '../config/env.js'
import { connectDatabase, disconnectDatabase } from '../config/db.js'
import { userModel } from '../models/User.js'
import { seedAdmin } from '../services/authService.js'

try {
  const { uri } = readConfig(process.env)
  if (!uri) throw Error()
  await connectDatabase(uri)
  await seedAdmin(userModel(mongoose.connection), process.env)
  console.log('Administrator created')
} catch (error) {
  console.error(error.status === 409 ? 'Existing account unchanged' : 'Seed failed. Check settings and connectivity.')
  process.exitCode = 1
} finally {
  await disconnectDatabase()
}
