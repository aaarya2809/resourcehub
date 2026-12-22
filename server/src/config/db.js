import mongoose from 'mongoose'

export async function connectDatabase(uri) {
  if (!uri) return () => 'unconfigured'
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
    await mongoose.connection.db.command({ ping: 1 })
    return () => mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  } catch {
    await mongoose.disconnect()
    throw Error('Atlas connection failed')
  }
}

export const disconnectDatabase = () => mongoose.disconnect()
