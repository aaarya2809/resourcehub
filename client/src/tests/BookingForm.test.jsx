import { vi,test,expect,beforeEach } from 'vitest'
import { render,screen,fireEvent,act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BookingForm from '../components/bookings/BookingForm'
import api from '../services/api'

vi.mock('../services/api',()=>({default:{get:vi.fn(),post:vi.fn()}}))
const click = label => fireEvent.click(screen.getByText(label))
const change = (label,value) => fireEvent.change(screen.getByLabelText(label),{target:{value}})
beforeEach(()=>{
  vi.resetAllMocks()
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
  render(<MemoryRouter><BookingForm item={{name:'Room',location:'East',_id:'a'}} /></MemoryRouter>)
  click('Review booking')
  expect(screen.getByText(/valid date/)).toBeVisible()
  change('Start date','2099-01-01')
  change('Start time','23:00')
  change('End date','2099-01-02')
  change('End time','01:00')
})

test('ignores late checks even after reverting an edit',async ()=>{
  let resolve
  api.get.mockReturnValueOnce(new Promise(r=>{resolve=r}))
  click('Check availability')
  change('Start time','22:00')
  change('Start time','23:00')
  await act(async ()=>resolve({data:{data:{available:true}}}))
  expect(screen.queryByText('Available')).toBeNull()
  api.get.mockResolvedValue({data:{data:{available:false}}})
  click('Check availability')
  expect(await screen.findByText('Unavailable')).toBeVisible()
})

test.each([[409,/Booking conflict/],[401,/Session expired/],[0,/Outcome uncertain/],[201,/Booking confirmed/]])('single confirmation %i',async(status,result)=>{
  if(status===201) api.post.mockResolvedValue({data:{data:{}}})
  else api.post.mockRejectedValue({response:{status}})
  click('Review booking')
  expect(screen.getByText(/Room/)).toBeVisible()
  click('Confirm booking')
  click('Confirm booking')
  expect(await screen.findByText(result)).toBeVisible()
  expect(api.post).toHaveBeenCalledTimes(1)
})
