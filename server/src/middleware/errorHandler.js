export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error)
  const messages = {
    400: 'Invalid request', 401: 'Authentication failed', 403: 'Forbidden',
    404: 'Route not found', 409: 'Account already exists', 413: 'Request too large',
    415: 'JSON required', 429: 'Too many attempts', 503: 'Service unavailable'
  }
  const status = /Mongo(Network|ServerSelection|TopologyClosed)/.test(error.name) ? 503 :
    Number.isInteger(error.status) && messages[error.status] ? error.status : 500
  const message = messages[status] || 'Internal server error'
  res.status(status).json({ success: false, message })
}
