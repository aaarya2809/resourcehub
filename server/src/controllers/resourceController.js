import { resourceRequest } from '../services/resourceService.js'

export async function handleResource(req, res, next) {
  const data = await resourceRequest(req.User.db, req.resourceInput)
  if (!data) return next({ status: 404 })
  res.status(req.method === 'POST' ? 201 : 200).json({ success: true, data })
}
