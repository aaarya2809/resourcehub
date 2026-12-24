import mongoose from 'mongoose'

const ref = model => ({ type: mongoose.Schema.Types.ObjectId, ref: model, required: true, immutable: true })
const schema = new mongoose.Schema({
  resource: ref('Resource'),
  user: ref('User'),
  startAt: { type: Date, required: true, immutable: true },
  endAt: { type: Date, required: true, immutable: true, validate(value) { return value > this.startAt } },
  status: { type: String, required: true, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  cancelledAt: Date,
  cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true, bufferCommands: false, versionKey: false })

schema.index({ resource: 1, status: 1, startAt: 1, endAt: 1 })
schema.index({ user: 1, startAt: -1, _id: -1 })
schema.index({ startAt: 1, _id: 1 })
schema.index({ createdAt: -1, _id: -1 })

export function bookingModel(connection) {
  return connection.models.Booking || connection.model('Booking', schema)
}
