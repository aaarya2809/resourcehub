import { test, expect } from 'vitest'
import request from 'supertest'
import { Types } from 'mongoose'
import { bookingReplica } from './bookingReplica.js'
import { createApp } from '../src/app.js'
import { bookingModel } from '../src/models/Booking.js'
import { resourceModel } from '../src/models/Resource.js'
import { userModel } from '../src/models/User.js'
import { cookie, issue } from '../src/utils/tokenUtils.js'
import { quote } from '../src/utils/reportCsv.js'

const suite = bookingReplica()
const app = createApp(suite)
const base = '/api/dashboard/reports'
const range = '?from=2020-01-02&to=2020-01-02'

test('quotes and neutralizes spreadsheet text', () => {
  for (const prefix of ['=', '+', '-', '@', ' \t=', '\r+', '\u0001@'])
    expect(quote(prefix+'value')).toBe('"\''+prefix+'value"')
  expect(quote('a,"b"\nc')).toBe('"a,""b""\nc"')
})

test('admin reports and exports share IST bounds and groups', async () => {
  async function agent(role) {
    const account = await userModel(suite.connection).create({ role, name: role, email: role+'@example.org', passwordHash: 'unused' })
    return request.agent(app).set('Cookie', cookie+'='+issue(account.id, suite.auth))
  }
  const admin = await agent('admin')
  const member = await agent('user')
  for (const path of [base, base+'.csv']) {
    await request(app).get(path+range).expect(401)
    await member.get(path+range).expect(403)
    await admin.get(path+range).type('text').send('unexpected').expect(400)
    for (const query of ['', range+'&from=x', range+'&resourceId=no', range+'&extra=x',
      '?from=2020-02-30&to=2020-03-01', '?from=2020-03-01&to=2020-01-01', '?from=2020-01-01&to=2021-01-01'])
      await admin.get(path+query).expect(400)
  }
  await admin.get(base+range+'&page=0').expect(400)
  const csv = base+'.csv'+range
  await admin.get(csv+'&page=1').expect(400)
  expect((await admin.get(csv).expect(200)).text.trim().split('\r\n')).toHaveLength(1)
  const room = new Types.ObjectId()
  await resourceModel(suite.connection).collection.insertOne({ _id: room, name: '=Room', category: 'Meeting Room' })
  const bookings = bookingModel(suite.connection).collection
  const row = (ms, resource = room, status = 'confirmed') => {
    const start = Date.parse('2020-01-01T18:30Z') + ms
    return { resource, status, startAt: new Date(start), endAt: new Date(start+1000) }
  }
  await bookings.insertMany([row(-1), row(0), row(86399999, room, 'cancelled'), row(86400000), row(1, new Types.ObjectId())])
  const get = async suffix => (await admin.get(base+range+suffix).expect(200)).body.data
  expect(await get('')).toMatchObject({ bookings: { total: 3, completed: 2, cancelled: 1 },
    categories: [{ name: 'Meeting Room', count: 2 }, { name: 'Unknown', count: 1 }],
    resources: { total: 2, items: [{ name: '=Room', total: 2 }, { name: 'Unknown' }] } })
  expect((await get('&resourceId='+room)).bookings.total).toBe(2)
  const result = await admin.get(csv).expect(200)
  expect(result.text).toContain(`"${room}","'=Room","Meeting Room","2","0","0","1","1"`)
  await bookings.insertMany(Array.from({ length: 4999 }, () => row(1, new Types.ObjectId())))
  expect((await get('&page=201')).resources.items).toHaveLength(1)
  await admin.get(csv).expect(413)
}, 30000)
