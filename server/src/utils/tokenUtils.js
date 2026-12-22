import jwt from 'jsonwebtoken'

export const cookie = 'resourcehub'
export const options = auth => ({ path: '/', httpOnly: true, sameSite: 'lax', secure: auth.secure })
export function issue(id, auth) {
  return jwt.sign({}, auth.secret, { algorithm: 'HS256', subject: id, expiresIn: auth.seconds })
}
export function subject(token, auth) {
  const payload = jwt.verify(token, auth.secret, { algorithms: ['HS256'] })
  if (!Number.isInteger(payload.exp) || !/^[a-f0-9]{24}$/.test(payload.sub)) throw Error()
  return payload.sub
}
