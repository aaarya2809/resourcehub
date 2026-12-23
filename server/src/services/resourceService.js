import { resourceModel } from '../models/Resource.js'

export async function resourceRequest(connection, { id, fields, query }) {
  const Resource = resourceModel(connection)
  if (fields) {
    if (!id) return Resource.create(fields)
    return Resource.findByIdAndUpdate(id, { $set: fields }, { returnDocument: 'after', runValidators: true })
  }
  const { status, category, location, minCapacity, search, page, limit } = query
  const filter = {}
  if (status !== 'all') filter.isActive = status === 'active'
  if (id) return Resource.findOne({ _id: id, ...filter })
  if (category) filter.category = category
  if (location) filter.location = location
  if (minCapacity) filter.capacity = { $gte: minCapacity }
  if (search) {
    const literal = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    filter.$or = [{ name: literal }, { location: literal }]
  }
  const [items, total] = await Promise.all([
    Resource.find(filter).sort({ name: 1, _id: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    Resource.countDocuments(filter)
  ])
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) }
}
