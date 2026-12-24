import { vi, it, expect } from 'vitest'
import api from '../services/api'
import { createBooking, cancelBooking, listBookings } from '../services/bookingService'
vi.mock('../services/api', () => ({default:{get:vi.fn(),post:vi.fn(),patch:vi.fn()}}))

it('sends strict writes and omits empty filters', async () => {
  for (const fn of Object.values(api)) fn.mockResolvedValue({data:{data:42}})
  const body = {resourceId:'a',startAt:'b',endAt:'c'}
  const config = {headers:{'X-ResourceHub-Request':'1'}}
  expect(await createBooking({...body,user:'x'})).toBe(42)
  expect(api.post).toHaveBeenCalledWith('/bookings',body,config)
  await cancelBooking('a')
  expect(api.patch).toHaveBeenCalledWith('/bookings/a/cancel',{},config)
  await listBookings({page:2,status:''})
  expect(api.get.mock.calls[0][1].params).toEqual({page:2})
})
