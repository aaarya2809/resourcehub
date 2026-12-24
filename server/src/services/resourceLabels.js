import { resourceModel } from '../models/Resource.js'

export async function resourceLabels(db, rows, admin, includeLocation = false) {
  if (!rows.length) return new Map()
  const visible = { _id: { $in: [...new Set(rows.map(row => String(row.resource)))] } }
  if (!admin) visible.isActive = true
  const fields = includeLocation ? 'name location' : 'name'
  const resources = await resourceModel(db).find(visible, fields).lean()
  return new Map(resources.map(r => [String(r._id), includeLocation ? r.name+' · '+r.location : r.name]))
}
