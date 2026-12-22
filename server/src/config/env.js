export function readConfig(env) {
  const mode = env.NODE_ENV || 'development'
  const port = Number(env.PORT ?? 5001)
  const origin = env.CLIENT_URL ?? 'http://localhost:5173'
  const uri = env.MONGODB_URI?.trim()
  if (!['development', 'test', 'production'].includes(mode)) throw Error('Invalid NODE_ENV')
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid PORT')
  if (!/^https?:\/\//.test(origin) || new URL(origin).origin !== origin) throw Error('Invalid CLIENT_URL')
  if (mode === 'production' && (!uri || !env.CLIENT_URL)) throw Error('Missing production settings')
  if (uri && (!uri.startsWith('mongodb+srv://') || !new URL(uri).hostname || /[<>\s]/.test(uri))) {
    throw Error('Invalid Atlas URI')
  }
  const secret = env.JWT_SECRET
  if (!/^[a-f0-9]{64}$/i.test(secret ?? '') || new Set(secret).size < 8) throw Error('Invalid JWT_SECRET')
  const duration = /^(\d{1,5})(s|m|h)$/.exec(env.JWT_EXPIRES_IN ?? '1h')
  const seconds = duration && Number(duration[1]) * { s: 1, m: 60, h: 3600 }[duration[2]]
  if (!seconds || seconds > 3600) throw Error('Invalid JWT_EXPIRES_IN')
  return { port, origin, uri, auth: { secret, seconds, secure: mode === 'production' } }
}
