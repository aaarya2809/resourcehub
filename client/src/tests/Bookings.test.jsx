import { test,expect,vi,beforeEach,afterEach } from 'vitest'
import { render,screen,fireEvent,waitFor } from '@testing-library/react'
import BookingList from '../components/bookings/BookingList'
import api from '../services/api'

vi.mock('../services/api',()=>({default:{get:vi.fn(),patch:vi.fn()}}))
const row = {_id:'one',user:'member',resource:'hidden',status:'confirmed',
  startAt:'2030-01-01T00:00Z',endAt:'2030-01-01T01:00Z'}
const ok = data => ({data:{data}})
const click = async label => fireEvent.click(await screen.findByText(label))
beforeEach(()=>{
  vi.resetAllMocks()
  vi.useFakeTimers({toFake:['Date']})
  vi.setSystemTime(new Date('2029-01-01'))
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
})
afterEach(()=>vi.useRealTimers())

test.each([200,409])('admin refreshes details and history after cancellation %i',async status=>{
  let current = row
  api.get.mockImplementation(async url=>{
    if(url.startsWith('/resources')) throw Error()
    return ok(url==='/bookings' ? {items:[current],page:1,total:1,totalPages:1} : current)
  })
  api.patch.mockImplementation(async ()=>{
    current = {...row,status:'cancelled',cancelledAt:'2029-01-01T00:00Z',cancelledBy:'actor'}
    if(status===409) throw {response:{status}}
    return ok(current)
  })
  render(<BookingList admin />)
  expect(screen.getByText('Loading bookings…')).toBeVisible()
  expect(await screen.findByText('Resource unavailable')).toBeVisible()
  expect(screen.getByText('User member')).toBeVisible()
  await click('Details')
  await screen.findByText('Booking one')
  await click('Cancel booking')
  expect(api.patch).not.toHaveBeenCalled()
  await click('Confirm cancellation')
  await waitFor(()=>expect(screen.getAllByText(/by actor/)).toHaveLength(2))
  expect(screen.queryByText('Cancel booking')).toBeNull()
  expect(api.patch).toHaveBeenCalledTimes(1)
})

test('a withheld name remains filterable even if the catalogue fails', async () => {
  api.get.mockImplementation(async url => {
    if (url === '/resources') throw Error()
    return ok({items:[row],page:1,total:1,totalPages:1})
  })
  render(<BookingList />)
  await screen.findByText('Resource unavailable')
  expect(api.get).toHaveBeenCalledTimes(1)
  await click(/All resources ▾/)
  await screen.findByRole('alert')
  await click('Resource unavailable · hidden')
  await click('Apply filters')
  await waitFor(() => expect(api.get).toHaveBeenLastCalledWith('/bookings',
    expect.objectContaining({params:expect.objectContaining({resourceId:'hidden'})})))
  expect(api.get.mock.calls.map(([url]) => url)).toEqual(['/bookings','/resources','/bookings'])
})

test('member retries, pages and resets filters',async ()=>{
  api.get.mockRejectedValueOnce(Error()).mockImplementation(async (url,{params})=>{
    expect(url).toBe('/bookings')
    const items = params.status ? [] : [{...row,resourceLabel:'Desk · East',startAt:'2028-01-01T00:00Z'}]
    return ok({items,page:params.page,total:15,totalPages:2})
  })
  render(<BookingList />)
  await click('Retry')
  await screen.findByText('Desk · East')
  expect(screen.queryByText('Cancel booking')).toBeNull()
  expect(screen.queryByText('User member')).toBeNull()
  await click('Next')
  await screen.findByText('Page 2 of 2')
  fireEvent.change(screen.getByLabelText('Status'),{target:{value:'cancelled'}})
  await click('Apply filters')
  await screen.findByText('No matching bookings')
  expect(screen.getByText('Page 1 of 2')).toBeVisible()
  await click('Clear')
  await screen.findByText('Desk · East')
})
