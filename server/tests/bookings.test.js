import { beforeAll, expect, test, vi } from 'vitest'
import { bookingModel } from '../src/models/Booking.js'
import request from 'supertest'
import { bookingReplica } from './bookingReplica.js'
import { userModel } from '../src/models/User.js'
import { resourceModel } from '../src/models/Resource.js'
import { issue, cookie } from '../src/utils/tokenUtils.js'
import { createApp } from '../src/app.js'

const suite = bookingReplica()
const app = createApp(suite)
const Resource = resourceModel(suite.connection)
const Booking = bookingModel(suite.connection)
const [owner, other, admin] = Array.from({ length: 3 }, () => request.agent(app))
const headers = { Origin: suite.origin, 'X-ResourceHub-Request': '1' }
const base = '/api/bookings'
const epoch = Math.floor(Date.now() / 3600000) * 3600000
const time = hour => new Date(epoch + hour * 3600000).toISOString()
const slot = (resourceId, a = 10, b = 12) => ({ resourceId, startAt: time(a), endAt: time(b) })
const post = (body, agent = owner) => agent.post(base).set(headers).send(body)
const room = async name => (await Resource.create({ name, category: 'Meeting Room', description: 'Quiet', location: 'East', capacity: 4 })).id

beforeAll(async () => {
  for (const [name, agent] of [['owner', owner], ['other', other], ['admin', admin]]) {
    const user = await userModel(suite.connection).create({ role: agent === admin ? 'admin' : 'user', name, email: name+'@example.org', passwordHash: 'unused' })
    agent.set('Cookie', cookie+'='+issue(user.id, suite.auth))
  }
})

test('history preserves IDs and scopes inactive labels', async () => {
  const resourceId = await room('History')
  await post(slot(resourceId)).expect(201)
  const rows = async agent => (await agent.get(base).query({ resourceId }).expect(200)).body.data.items
  expect(await rows(owner)).toMatchObject([{ resourceLabel: 'History · East' }])
  await Resource.updateOne({ _id: resourceId }, { isActive: false })
  expect(await rows(owner)).toMatchObject([{ resource: resourceId, resourceLabel: null }])
  expect(await rows(other)).toEqual([])
  expect(await rows(admin)).toMatchObject([{ resourceLabel: 'History · East' }])
})

test('protects writes and rejects invalid input', async () => {
  const id = await room('Validation')
  await request(app).get(base).expect(401)
  await owner.post(base).send(slot(id)).expect(403)
  for (const body of [slot(id,-2,-1), slot(id,12,12), slot('bad'), { ...slot(id), user: id },
    { ...slot(id), startAt: '2030-01-01T10:00' }, slot({ $ne: null })]) await post(body).expect(400)
  await owner.get(base+'?page=1&page=2').expect(400)
  await owner.get(base+'?limit=51').expect(400)
  await owner.get(base+'?from=2030-02-30T10:00Z').expect(400)
  await post(slot(id), request(app)).expect(401)
  await owner.post(base).set(headers).set('Origin', 'https://example.org').send(slot(id)).expect(403)
})

test('admin cancellation preserves actor and paginated history', async () => {
  const id = await room('Pagination')
  const first = (await post(slot(id)).expect(201)).body.data
  await post(slot(id,12,14)).expect(201)
  const query = { resourceId: id, limit: 1, page: 2 }
  const page = (await owner.get(base).query(query).expect(200)).body.data
  expect(page).toMatchObject({ total: 2, totalPages: 2, items: [{ _id: first._id }] })
  const path = base+'/'+first._id+'/cancel'
  await owner.patch(path).send({}).expect(403)
  await admin.patch(path).set(headers).send({ status: 'cancelled' }).expect(400)
  const result = (await admin.patch(path).set(headers).send({}).expect(200)).body.data
  expect(result.cancelledBy).toBeTruthy()
  expect(result.cancelledBy).not.toBe(first.user)
  expect(result.cancelledAt).toBeTruthy()
  const filtered = await owner.get(base).query({ resourceId: id, from: time(12), to: time(14) }).expect(200)
  expect(filtered.body.data.total).toBe(1)
})

test('serializes racing writes and rolls back conflicts', async () => {
  for (const name of ['Alpha', 'Beta']) {
    const id = await room(name)
    const results = await Promise.all([owner, other, admin].map(agent => post(slot(id), agent)))
    expect(results.map(r => r.status).sort()).toEqual([201,409,409])
    for (const [a,b] of [[9,11],[11,13],[9,13],[10,11]]) await post(slot(id,a,b)).expect(409)
    expect((await Resource.findById(id)).bookingVersion).toBe(1)
    expect((await admin.get(base).query({ resourceId: id })).body.data.total).toBe(1)
    await post(slot(id,12,14)).expect(201)
  }
})

test('scopes history and releases cancelled slots', async () => {
  const id = await room('History')
  const path = base+'/'+(await post(slot(id)).expect(201)).body.data._id
  const available = async value => {
    const result = await other.get('/api/resources/'+id+'/availability').query({ startAt: time(10), endAt: time(12) }).expect(200)
    expect(result.body.data).toEqual({ available: value })
  }
  await available(false)
  await other.get(path).expect(404)
  await admin.get(path).expect(200)
  const cancel = agent => agent.patch(path+'/cancel').set(headers).send({})
  await cancel(other).expect(404)
  await cancel(owner).expect(200)
  await cancel(owner).expect(409)
  await available(true)
  await post(slot(id), other).expect(201)
  await Resource.updateOne({ _id: id }, { isActive: false })
  await post(slot(id,14,15)).expect(404)
  const query = { resourceId: id, limit: 1, status: 'cancelled' }
  expect((await owner.get(base).query(query)).body.data).toMatchObject({ total: 1, items: [{ status: 'cancelled' }] })
  expect((await other.get(base).query(query)).body.data.total).toBe(0)
})

test('partial overlap has one winner while a different resource stays independent', async () => {
  const id = await room('Partial')
  const separate = await room('Independent')
  const [a, b, c] = await Promise.all([
    post(slot(id,10,13)), post(slot(id,12,14), other), post(slot(separate,10,13), admin)
  ])
  expect([a.status, b.status].sort()).toEqual([201,409])
  expect(c.status).toBe(201)
  for (const resource of [id, separate]) {
    expect(await Booking.countDocuments({ resource })).toBe(1)
    expect((await Resource.findById(resource)).bookingVersion).toBe(1)
  }
})

test('failure after insert aborts both writes and permits retry', async () => {
  const id = await room('Abort')
  const save = Booking.prototype.save
  let inserted = false
  const spy = vi.spyOn(Booking.prototype, 'save').mockImplementationOnce(async function (options) {
    await save.call(this, options)
    inserted = true
    throw Error('Injected after insert')
  })
  try {
    await post(slot(id)).expect(500)
    expect(inserted).toBe(true)
  } finally {
    spy.mockRestore()
  }
  expect(await Booking.countDocuments({ resource: id })).toBe(0)
  expect((await Resource.findById(id)).bookingVersion).toBe(0)
  await post(slot(id)).expect(201)
})

test('only one authorized cancellation wins and its audit fields survive', async () => {
  const id = await room('Cancel race')
  const original = (await post(slot(id)).expect(201)).body.data
  const path = base+'/'+original._id
  const cancel = agent => agent.patch(path+'/cancel').set(headers).send({})
  const [a,b,c] = await Promise.all([cancel(owner), cancel(admin), cancel(other)])
  expect([a.status,b.status].sort()).toEqual([200,409])
  expect(c.status).toBe(404)
  const actor = a.status === 200 ? original.user :
    (await userModel(suite.connection).findOne({ role: 'admin' })).id
  const saved = (await owner.get(path).expect(200)).body.data
  expect(saved).toMatchObject({ user: original.user, status: 'cancelled', cancelledBy: actor,
    cancelledAt: (a.status === 200 ? a : b).body.data.cancelledAt })
  await other.get(path).expect(404)
  await post(slot(id), other).expect(201)
})

test('started and ended bookings remain visible and cannot be cancelled', async () => {
  const id = await room('Past')
  const user = await userModel(suite.connection).findOne({ name: 'owner' })
  for (const [start,end] of [[-4,-2],[-1,2]]) {
    const record = await Booking.create({ resource: id, user: user._id, startAt: time(start), endAt: time(end) })
    const path = base+'/'+record.id
    for (const agent of [owner, admin]) await agent.patch(path+'/cancel').set(headers).send({}).expect(409)
    expect((await owner.get(path).expect(200)).body.data.status).toBe('confirmed')
  }
})

test('deactivation racing creation leaves exactly the committed history', async () => {
  const id = await room('Deactivate')
  const resource = '/api/resources/'+id
  const [creation] = await Promise.all([
    post(slot(id)), admin.patch(resource+'/status').set(headers).send({ isActive: false }).expect(200)
  ])
  expect([201,404]).toContain(creation.status)
  const count = creation.status === 201 ? 1 : 0
  await post(slot(id,14,16)).expect(404)
  await owner.get(resource+'/availability').query({ startAt: time(14), endAt: time(16) }).expect(404)
  expect(await Resource.findById(id).lean()).toMatchObject({ isActive: false, bookingVersion: count })
  expect(await Booking.countDocuments({ resource: id })).toBe(count)
  if (count) await owner.get(base+'/'+creation.body.data._id).expect(200)
})
