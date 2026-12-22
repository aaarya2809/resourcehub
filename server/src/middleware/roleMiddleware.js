export const requireRole = role => (req, _res, next) => {
  if (!req.user) return next({ status: 401 })
  if (req.user.role !== role) return next({ status: 403 })
  next()
}
