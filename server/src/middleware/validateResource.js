import { parseBody, parseQuery } from '../validators/resourceValidators.js'

export const validateResource = action => (req, _res, next) => {
  const { id } = req.params
  if (id !== undefined && !/^[a-f0-9]{24}$/i.test(id)) return next({ status: 400 })
  const query = parseQuery(req.originalUrl, action === 'list', req.user.role === 'admin')
  const fields = req.method === 'GET' || req.method === 'HEAD' ? undefined : parseBody(req.body, action)
  req.resourceInput = { id, query, fields }
  next()
}
