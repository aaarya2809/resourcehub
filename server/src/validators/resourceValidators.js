export const categories = ['Meeting Room', 'Lab Equipment', 'Workspace']
const positive = n => Number.isSafeInteger(n) && n > 0
const validText = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max
export function validAmenities(values) {
  return Array.isArray(values) && values.length <= 20 &&
    values.every(v => validText(v, 80) && !/\p{Cc}/u.test(v)) &&
    new Set(values.map(v => v.trim().toLowerCase())).size === values.length
}

function check(ok) {
  if (!ok) throw Object.assign(Error(), { status: 400 })
}
function text(value, max = 120) {
  check(validText(value, max))
  return value.trim()
}
function integer(value) {
  check(/^[1-9]\d*$/.test(value) && positive(Number(value)))
  return Number(value)
}
function category(value) {
  const label = text(value)
  check(categories.includes(label))
  return label
}

export function parseBody(body, action) {
  check(body && typeof body === 'object' && !Array.isArray(body))
  const keys = Object.keys(body)
  check(keys.length)
  if (action === 'status') {
    check(keys.length === 1 && keys[0] === 'isActive' && typeof body.isActive === 'boolean')
    return { isActive: body.isActive }
  }
  const fields = {}
  for (const key of keys) {
    const value = body[key]
    switch (key) {
      case 'name':
      case 'location': fields[key] = text(value); break
      case 'description': fields.description = text(value, 2000); break
      case 'category': fields.category = category(value); break
      case 'capacity': check(positive(value)); fields.capacity = value; break
      case 'amenities': check(validAmenities(value)); fields.amenities = value.map(v => v.trim()); break
      default: check(false)
    }
  }
  if (action === 'create') check(['name','description','location','category','capacity'].every(k => Object.hasOwn(fields, k)))
  return fields
}

export function parseQuery(url, list, admin) {
  const raw = url.includes('?') ? url.slice(url.indexOf('?') + 1) : ''
  try {
    decodeURIComponent(raw)
  } catch {
    check(false)
  }
  const entries = new URLSearchParams(raw)
  const query = { page: 1, limit: 12, status: admin ? 'all' : 'active' }
  const seen = new Set()
  for (const [key, value] of entries) {
    check(list && !seen.has(key))
    seen.add(key)
    switch (key) {
      case 'page':
      case 'limit':
      case 'minCapacity': query[key] = integer(value); break
      case 'location':
      case 'search': query[key] = text(value); break
      case 'category': query.category = category(value); break
      case 'status': check(['active','inactive','all'].includes(value)); query.status = value; break
      default: check(false)
    }
  }
  check(query.limit <= 50 && Number.isSafeInteger((query.page - 1) * query.limit))
  if (!admin && query.status !== 'active') throw Object.assign(Error(), { status: 403 })
  return query
}
