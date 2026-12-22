export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error)
  const status = [400, 404, 413, 415].includes(error.status) ? error.status : 500
  const message = status === 404 ? 'Route not found' :
    status === 500 ? 'Internal server error' : 'Invalid request'
  res.status(status).json({ success: false, message })
}
