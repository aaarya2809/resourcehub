import { test, expect, vi } from 'vitest'
import request from 'supertest'
import { bookingReplica } from './bookingReplica.js'
import { createApp } from '../src/app.js'
import { bookingModel } from '../src/models/Booking.js'
import { resourceModel } from '../src/models/Resource.js'
import { userModel } from '../src/models/User.js'
import { cookie, issue } from '../src/utils/tokenUtils.js'

const suite = bookingReplica()
const app = createApp(suite)
const Booking = bookingModel(suite.connection)
const Resource = resourceModel(suite.connection)
const User = userModel(suite.connection)
const base = '/api/dashboard/'

test('isolates personal summaries and ranks global activity at one instant', async () => {
  const agents = {}
  for (const role of ['user', 'admin']) {
    const user = await User.create({ role, name: role, email: role+'@example.org', passwordHash: 'unused' })
    agents[role] = request.agent(app).set('Cookie', cookie+'='+issue(user.id, suite.auth))
    agents[role].uid = user._id
  }
  const { user, admin } = agents
  for (const path of ['me', 'admin']) {
    await request(app).get(base+path).expect(401)
    await admin.get(base+path+'?x=1&x=2').expect(400)
  }
  await user.get(base+'admin').expect(403)
  const get = async (agent, path = 'me') =>
    (await agent.get(base+path).expect('Cache-Control', 'no-store').expect(200)).body.data
  expect(await get(user)).toMatchObject({ nextReservation: null, recent: [], bookings: { total: 0 } })
  const empty = await get(admin, 'admin')
  expect(empty).toMatchObject({
    bookings: { total: 0, upcoming: 0, ongoing: 0, completed: 0, cancelled: 0 },
    resources: { total: 0, active: 0, inactive: 0 },
    recent: [], upcomingReservations: [], categories: [], topResources: []
  })
  expect(empty.activity.map(d => d.count)).toEqual(Array(30).fill(0))
  const rooms = await Resource.create(Array.from({ length: 6 }, (_, i) => ({
    name: 'Room '+i, category: 'Meeting Room', description: 'Quiet', location: 'East', capacity: 4, isActive: i !== 5
  })))
  const now = Date.now()
  const today = new Date(now + 330 * 60000).toISOString().slice(0, 10)
  const first = Date.parse(today+'T00:00:00+05:30') - 29 * 86400000
  const rows = [-1,0,1,1,3,4,5,6,7,8].map((offset, i) => ({
    user: i === 9 ? admin.uid : user.uid, resource: rooms[i % 6]._id,
    startAt: new Date(now+offset*1000), endAt: new Date(now+(offset+1)*1000),
    createdAt: new Date(i < 3 ? first+i-1 : now-10+i), status: i === 8 ? 'cancelled' : 'confirmed'
  }))
  await Booking.collection.insertMany(rows)
  vi.useFakeTimers({ toFake: ['Date'] })
  try {
    vi.setSystemTime(now)
    const personal = await get(user)
    expect(personal.bookings).toEqual({ total: 9, completed: 1, ongoing: 1, upcoming: 6, cancelled: 1 })
    expect(personal.activeResources).toBe(5)
    expect(personal.nextReservation._id).toBe(String(rows[2]._id))
    expect(personal.recent).toHaveLength(5)
    expect(personal.recent.find(row => row.resource === String(rooms[5]._id)).resourceName)
      .toBe('Resource unavailable')
    expect(personal.recent[0]._id).toBe(String(rows[8]._id))
    expect(personal.recent[0]).not.toHaveProperty('user')
    expect((await get(admin)).bookings.total).toBe(1)
    const all = await get(admin, 'admin')
    expect(all).toMatchObject({ totalUsers: 2, resources: { total: 6, active: 5, inactive: 1 },
      categories: [{ name: 'Meeting Room', count: 6 }], bookings: { total: 10 } })
    expect(all.upcomingReservations.map(r => r._id)).toEqual(rows.slice(2, 7).map(r => String(r._id)))
    expect(all.topResources).toHaveLength(5)
    expect(all.topResources[0].count).toBe(2)
    expect(all.activity).toHaveLength(30)
    expect(all.activity[0].count).toBe(2)
    expect(all.activity.at(-1).name).toBe(today)
    expect(all.activity.reduce((n, day) => n + day.count, 0)).toBe(9)
  } finally { vi.useRealTimers() }
  await verifyGlobalIndexes(now)
})

async function verifyGlobalIndexes(now) {
  await Booking.init()
  const indexes = await Booking.collection.indexes()
  for (const key of ['createdAt', 'startAt']) {
    const direction = key === 'createdAt' ? -1 : 1
    const sort = { [key]: direction, _id: direction }
    expect(indexes.map(index => Object.entries(index.key))).toContainEqual(Object.entries(sort))
    const filter = key === 'startAt' ? { status: 'confirmed', startAt: { $gt: new Date(now) } } : {}
    const plan = await Booking.find(filter).sort(sort).limit(5).explain('executionStats')
    expect(plan.executionStats.totalKeysExamined).toBeGreaterThan(0)
    expect(JSON.stringify(plan.queryPlanner.winningPlan)).toContain(key+'_'+direction+'__id_'+direction)
  }
}
