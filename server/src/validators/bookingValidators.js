function check(condition) {
  if (!condition) throw Object.assign(new Error(), { status: 400 })
}

function fields(input, allowed) {
  check(input && [null, Object.prototype].includes(Object.getPrototypeOf(input)))
  check(Object.keys(input).every(key => allowed.includes(key) && typeof input[key] === 'string'))
}

function id(value) {
  check(typeof value === 'string' && /^[a-f0-9]{24}$/i.test(value))
  return value
}

function timestamp(value) {
  check(typeof value === 'string' && /^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(value))
  const date = new Date(value)
  check(Number.isFinite(date.getTime()) && new Date(value.slice(0,10)).toISOString().startsWith(value.slice(0,10)))
  return date
}

function positive(value) {
  check(/^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)))
  return Number(value)
}

export function bookingInput(req, action) {
  const query = req.query
  const interval = ['startAt', 'endAt']
  const result = {}
  if (req.params.id !== undefined) result.id = id(req.params.id)
  if (action === 'list') {
    fields(query, ['page','limit','resourceId','status','from','to'])
    const page = positive(query.page ?? '1')
    const limit = positive(query.limit ?? '12')
    check(limit <= 50 && Number.isSafeInteger((page - 1) * limit))
    if (query.status !== undefined) check(['confirmed','cancelled'].includes(query.status))
    if (query.resourceId !== undefined) result.resource = id(query.resourceId)
    if (query.from !== undefined) result.from = timestamp(query.from)
    if (query.to !== undefined) result.to = timestamp(query.to)
    check(!result.from || !result.to || result.from < result.to)
    return { ...result, page, limit, status: query.status }
  }
  fields(query, action === 'availability' ? interval : [])
  if (action === 'cancel') fields(req.body, [])
  if (action === 'create' || action === 'availability') {
    const input = action === 'create' ? req.body : query
    if (action === 'create') fields(input, ['resourceId', ...interval])
    result.resource = result.id ?? id(input.resourceId)
    result.startAt = timestamp(input.startAt)
    result.endAt = timestamp(input.endAt)
    check(result.startAt < result.endAt && (action !== 'create' || result.startAt > new Date()))
  }
  return result
}
