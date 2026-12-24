export function check(valid) {
  if (!valid) throw Object.assign(new Error(), { status: 400 })
}

function rejectBody(req) {
  check(req.body == null && !req.get('Transfer-Encoding') && !Number(req.get('Content-Length')))
}

export function noParameters(req) {
  rejectBody(req)
  check(!Object.keys(req.query).length)
}

export function reportInput(req, csv) {
  rejectBody(req)
  const query = req.query
  const keys = csv ? ['from', 'to', 'resourceId'] : ['from', 'to', 'resourceId', 'page']
  check(Object.entries(query).every(([k,v]) => keys.includes(k) && typeof v === 'string'))
  const { from, to, resourceId, page = '1' } = query
  for (const value of [from, to]) {
    check(/^\d{4}-\d\d-\d\d$/.test(value) && !value.startsWith('0000') &&
      Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value))
  }
  check(from <= to && Date.parse(to)-Date.parse(from) <= 365*86400000)
  check(resourceId === undefined || /^[a-f\d]{24}$/i.test(resourceId))
  check(/^[1-9]\d*$/.test(page) && Number.isSafeInteger(Number(page)*25))
  return { from, to, resourceId, page: Number(page) }
}
