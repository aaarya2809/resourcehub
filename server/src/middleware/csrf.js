export function csrf(req, res, next) {
  res.set('Cache-Control', 'no-store')
  if (req.method === 'POST') {
    if (req.get('Origin') !== req.app.locals.session.origin ||
        req.get('X-ResourceHub-Request') !== '1') return next({ status: 403 })
    if (!req.is('application/json')) return next({ status: 415 })
  }
  next()
}
