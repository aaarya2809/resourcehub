import { Types } from 'mongoose'
import { bookingModel } from '../models/Booking.js'
import { resourceModel } from '../models/Resource.js'
import { counts, emptyCounts, day, ist } from './dashboardService.js'

export async function buildReport(db, { from, to, resourceId, page }, csv, asOf) {
  const match = { startAt: { $gte: new Date(Date.parse(from)-ist), $lt: new Date(Date.parse(to)+day-ist) } }
  if (resourceId) match.resource = new Types.ObjectId(resourceId)
  const pipeline = [
    { $match: match },
    { $group: { _id: '$resource', ...counts(asOf) } },
    { $sort: { total: -1, _id: 1 } }
  ]
  if (csv) pipeline.push({ $limit: 5001 })
  pipeline.push(
    { $lookup: { from: resourceModel(db).collection.name, localField: '_id', foreignField: '_id', as: 'room' } },
    { $set: {
      name: { $ifNull: [{ $first: '$room.name' }, 'Unknown'] },
      category: { $ifNull: [{ $first: '$room.category' }, 'Unknown'] }
    } }, { $unset: 'room' }
  )
  const Booking = bookingModel(db)
  if (csv) {
    const rows = await Booking.aggregate(pipeline).allowDiskUse(true)
    if (rows.length > 5000) throw Object.assign(new Error(), { status: 413 })
    return rows
  }
  const sums = Object.fromEntries(Object.keys(emptyCounts).map(key => [key, { $sum: '$'+key }]))
  pipeline.push({ $facet: {
    totals: [{ $group: { _id: null, groups: { $sum: 1 }, ...sums } }, { $unset: '_id' }],
    categories: [
      { $group: { _id: '$category', count: { $sum: '$total' } } },
      { $sort: { _id: 1 } }, { $project: { _id: 0, name: '$_id', count: 1 } }
    ],
    items: [{ $skip: (page-1)*25 }, { $limit: 25 }]
  } })
  const [{ totals, categories, items }] = await Booking.aggregate(pipeline).allowDiskUse(true)
  const { groups = 0, ...bookings } = totals[0] ?? emptyCounts
  return { asOf, filters: { from, to, resourceId }, bookings, categories,
    resources: { items, page, total: groups, totalPages: Math.ceil(groups/25) } }
}
