import { beforeAll, expect, test } from 'vitest'
import request from 'supertest'
import { isolatedSuite } from './helpers.js'
import { userModel } from '../src/models/User.js'
import { resourceModel } from '../src/models/Resource.js'
import { issue, cookie } from '../src/utils/tokenUtils.js'
import { createApp } from '../src/app.js'

const suite = isolatedSuite()
const app = createApp(suite)
const Resource = resourceModel(suite.connection)
const base = '/api/resources'
const missing = '/000000000000000000000000'
const room = { name: 'Alpha', category: 'Meeting Room', description: 'Quiet', location: 'East', capacity: 4 }
const admin = request.agent(app)
const member = request.agent(app)
const guest = request.agent(app)
const headers = { Origin: suite.origin, 'X-ResourceHub-Request': '1' }
const create = async body => (await admin.post(base).set(headers).send(body).expect(201)).body.data

beforeAll(async () => {
  for (const [role, agent] of [['user', member], ['admin', admin]]) {
    const user = await userModel(suite.connection).create({ role, name: role, email: role+'@example.org', passwordHash: 'unused' })
    agent.set('Cookie', cookie+'='+issue(user.id, suite.auth))
  }
})

test('routes enforce session, role and CSRF before changes', async () => {
  for (const path of ['', missing]) await guest.get(base+path).expect(401)
  for (const [method, path, body] of [['post', '', room], ['patch', missing, room], ['patch', missing+'/status', { isActive: false }]]) {
    const send = agent => agent[method](base+path).set(headers)
    await send(guest).send(body).expect(401)
    await send(member).send(body).expect(403)
    await send(admin).set('Origin', 'https://example.org').send(body).expect(403)
    await send(admin).unset('X-ResourceHub-Request').send(body).expect(403)
    await send(admin).type('form').send(body).expect(415)
    if (path) await send(admin).send(body).expect(404)
  }
  expect(await Resource.countDocuments()).toBe(0)
})

test('standalone database refuses transactional creation without a partial write', async () => {
  const resource = await Resource.create({ ...room, name: 'Standalone' })
  const start = Date.now() + 3600000
  await member.post('/api/bookings').set(headers).send({
    resourceId: resource.id, startAt: new Date(start), endAt: new Date(start + 60000)
  }).expect(503)
  expect((await Resource.findById(resource.id)).bookingVersion).toBe(0)
  expect(await suite.connection.collection('bookings').countDocuments({ resource: resource._id })).toBe(0)
  await Resource.deleteOne({ _id: resource._id })
})

test('strict model and body checks, protected fields, partial updates', async () => {
  expect(Resource.db).toBe(suite.connection)
  for (const fields of [{ capacity: 0 }, { capacity: 1.5 }, { name: ' ' }, { category: 'Other' },
    { amenities: ['Desk',' desk'] }, { amenities: ['a\nb'] }, { amenities: Array(21).fill('x') }]) {
    await expect(new Resource({ ...room, ...fields }).validate()).rejects.toThrow()
    await admin.post(base).set(headers).send({ ...room, ...fields }).expect(400)
  }
  const item = await create(room)
  expect(item).toMatchObject({ isActive: true, bookingVersion: 0, amenities: [] })
  const path = base+'/'+item._id
  for (const body of [[], {}, { capacity: '2' }, { amenities: [['a']] }, { $set: room }, { 'name.a': 'x' },
    ...['bookingVersion','isActive','createdAt','updatedAt','_id','__v','extra'].map(key => ({ name: 'Changed', [key]: 1 }))]) {
    await admin.patch(path).set(headers).send(body).expect(400)
  }
  await admin.patch(path+'/status').set(headers).send({ isActive: 'false' }).expect(400)
  await admin.patch(path+'/status').set(headers).send({ isActive: false, name: 'Changed' }).expect(400)
  await admin.patch(base+'/bad').set(headers).send(room).expect(400)
  await admin.patch(base+'/bad/status').set(headers).send({ isActive: false }).expect(400)
  expect((await admin.get(path)).body.data).toEqual(item)
  const edited = await admin.patch(path).set(headers).send({ description: ' New ' }).expect(200)
  expect(edited.body.data).toMatchObject({ ...room, description: 'New', bookingVersion: 0 })
})

test('visibility, exact counts, stable pages and literal search', async () => {
  const a = await create({ ...room, location: 'West.*', capacity: 8 })
  const b = await create({ ...room, location: 'West.*', capacity: 8 })
  const query = '?category=Meeting%20Room&minCapacity=8&location=West.*&search=.*&limit=1'
  for (const [page, item] of [[1,a],[2,b],[3,null]]) {
    const { data } = (await member.get(base+query+'&page='+page).expect(200)).body
    expect(data).toMatchObject({ total: 2, totalPages: 2, page, items: item ? [item] : [] })
  }
  const path = base+'/'+a._id
  const status = isActive => admin.patch(path+'/status').set(headers).send({ isActive }).expect(200)
  await status(false)
  await status(false)
  expect((await member.get(path).expect(404)).body).toEqual((await member.get(base+missing).expect(404)).body)
  await admin.get(path).expect(200)
  expect((await member.get(base+query)).body.data.total).toBe(1)
  expect((await admin.get(base+query)).body.data.total).toBe(2)
  expect((await admin.get(base+'?status=inactive')).body.data.items[0]._id).toBe(a._id)
  for (const value of ['all','inactive']) await member.get(base+'?status='+value).expect(403)
  await status(true)
  await member.get(path).expect(200)
  for (const suffix of ['/bad','?limit=51','?page=0','?page=9007199254740991','?limit=1&limit=2','?q=x','?search[x]=1','?minCapacity=1.5']) {
    await member.get(base+suffix).expect(400)
  }
})
