import { resourceLabels } from './resourceLabels.js'
import { resourceModel } from '../models/Resource.js'
import { bookingModel } from '../models/Booking.js'

function fail(status) {
  throw Object.assign(new Error(), { status })
}

export async function cancel(db, user, { id }) {
  const Booking = bookingModel(db)
  const visible = { ...scope(user), _id: id }
  const now = new Date()
  const booking = await Booking.findOneAndUpdate(
    { ...visible, status: 'confirmed', startAt: { $gt: now } },
    { $set: { status: 'cancelled', cancelledBy: user._id, cancelledAt: now } },
    { returnDocument: 'after', runValidators: true }
  ).lean()
  if (!booking) fail(await Booking.exists(visible) ? 409 : 404)
  return booking
}

function scope(user) {
  return user.role === 'admin' ? {} : { user: user._id }
}

export async function detail(db, user, { id }) {
  const booking = await bookingModel(db).findOne({ ...scope(user), _id: id }).lean()
  if (!booking) fail(404)
  return booking
}

export async function list(db, user, { page, limit, resource, status, from, to }) {
  const filter = scope(user)
  if (resource) filter.resource = resource
  if (status) filter.status = status
  if (from) filter.endAt = { $gt: from }
  if (to) filter.startAt = { $lt: to }
  const Booking = bookingModel(db)
  const [items, total] = await Promise.all([
    Booking.find(filter).sort({ startAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Booking.countDocuments(filter)
  ])
  const labels = await resourceLabels(db, items, user.role === 'admin', true)
  for (const row of items) row.resourceLabel = labels.get(String(row.resource)) ?? null
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) }
}

export async function availability(db, _user, input) {
  if (!await resourceModel(db).exists({ _id: input.resource, isActive: true })) fail(404)
  return { available: !await bookingModel(db).exists(overlap(input)) }
}

function overlap({ resource, startAt, endAt }) {
  return { resource, status: 'confirmed', startAt: { $lt: endAt }, endAt: { $gt: startAt } }
}

export async function create(db, user, input) {
  const Resource = resourceModel(db)
  const Booking = bookingModel(db)
  try {
    await Booking.init()
    return await db.transaction(async session => {
      // Force competing snapshots for this resource to conflict before reading bookings.
      const result = await Resource.updateOne({ _id: input.resource, isActive: true },
        { $inc: { bookingVersion: 1 } }, { session })
      if (!result.matchedCount) fail(404)
      if (input.startAt <= new Date()) fail(400)
      if (await Booking.exists(overlap(input)).session(session)) fail(409)
      const booking = new Booking({ ...input, user: user._id })
      await booking.save({ session })
      return booking.toObject()
    }, { readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' } })
  } catch (error) {
    if (error.name?.startsWith('Mongo') && !error.status) fail(503)
    throw error
  }
}
