import mongoose from 'mongoose'
import { categories, validAmenities } from '../validators/resourceValidators.js'

const text = maxlength => ({ type: String, trim: true, required: true, maxlength })
const schema = new mongoose.Schema({
  name: text(120),
  description: text(2000),
  location: text(120),
  category: { ...text(120), enum: categories },
  capacity: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
  amenities: { type: [String], required: true, default: [], castNonArrays: false,
    set: values => validAmenities(values) ? values.map(v => v.trim()) : values,
    validate: validAmenities },
  isActive: { type: Boolean, required: true, default: true },
  bookingVersion: { type: Number, required: true, default: 0, min: 0, validate: Number.isSafeInteger }
}, { timestamps: true, bufferCommands: false })

export function resourceModel(connection) {
  return connection.models.Resource || connection.model('Resource', schema)
}
