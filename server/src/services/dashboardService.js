import { bookingModel } from '../models/Booking.js'
import { resourceModel } from '../models/Resource.js'
import { userModel } from '../models/User.js'

export const emptyCounts = { total: 0, upcoming: 0, ongoing: 0, completed: 0, cancelled: 0 }

export function counts(now) {
  const sum = condition => ({ $sum: { $cond: [condition, 1, 0] } })
  const confirmed = (...conditions) => sum({ $and: [{ $eq: ['$status', 'confirmed'] }, ...conditions] })
  return {
    total: { $sum: 1 },
    upcoming: confirmed({ $gt: ['$startAt', now] }),
    ongoing: confirmed({ $lte: ['$startAt', now] }, { $gt: ['$endAt', now] }),
    completed: confirmed({ $lte: ['$endAt', now] }),
    cancelled: sum({ $eq: ['$status', 'cancelled'] })
  }
}

async function summary(db, filter, asOf, limit) {
  const Booking = bookingModel(db)
  const fields = 'resource startAt endAt createdAt status'
  const [totals, recent, upcoming] = await Promise.all([
    Booking.aggregate([{ $match: filter }, { $group: { _id: null, ...counts(asOf) } }, { $unset: '_id' }]),
    Booking.find(filter, fields).sort({ createdAt: -1, _id: -1 }).limit(5).lean(),
    Booking.find({ ...filter, status: 'confirmed', startAt: { $gt: asOf } }, fields)
      .sort({ startAt: 1, _id: 1 }).limit(limit).lean()
  ])
  const rows = [...recent, ...upcoming]
  const resources = await resourceModel(db).find({ _id: { $in: rows.map(row => row.resource) } }, 'name').lean()
  const names = new Map(resources.map(r => [String(r._id), r.name]))
  for (const row of rows) row.resourceName = names.get(String(row.resource)) ?? 'Unknown'
  return { asOf, bookings: totals[0] ?? emptyCounts, recent, upcomingReservations: upcoming }
}

export async function me(db, user, asOf) {
  const { upcomingReservations, ...data } = await summary(db, { user: user._id }, asOf, 1)
  const activeResources = await resourceModel(db).countDocuments({ isActive: true })
  return { ...data, activeResources, nextReservation: upcomingReservations[0] ?? null }
}

export const day = 86400000
export const ist = 19800000
const key = ms => new Date(ms).toISOString().slice(0, 10)

async function activityDays(Booking, asOf) {
  const first = Date.parse(key(+asOf + ist)) - 29 * day
  const groups = await Booking.aggregate([
    { $match: { createdAt: { $gte: new Date(first - ist), $lte: asOf } } },
    { $group: { _id: { $dateToString: { date: '$createdAt', timezone: 'Asia/Kolkata', format: '%Y-%m-%d' } }, count: { $sum: 1 } } }
  ])
  const byDate = new Map(groups.map(g => [g._id, g.count]))
  return Array.from({ length: 30 }, (_, i) => {
    const name = key(first + i * day)
    return { name, count: byDate.get(name) ?? 0 }
  })
}

export async function admin(db, _user, asOf) {
  const Resource = resourceModel(db)
  const Booking = bookingModel(db)
  const [data, totalUsers, total, active, categories, activity, topResources] = await Promise.all([
    summary(db, {}, asOf, 5), userModel(db).countDocuments(), Resource.countDocuments(),
    Resource.countDocuments({ isActive: true }),
    Resource.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }, { $project: { _id: 0, name: '$_id', count: 1 } }
    ]),
    activityDays(Booking, asOf),
    Booking.aggregate([
      { $group: { _id: '$resource', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } }, { $limit: 5 },
      { $lookup: { from: Resource.collection.name, localField: '_id', foreignField: '_id', as: 'room' } },
      { $project: { count: 1, name: { $ifNull: [{ $first: '$room.name' }, 'Unknown'] } } }
    ])
  ])
  return { ...data, totalUsers, resources: { total, active, inactive: total-active }, categories, activity, topResources }
}
