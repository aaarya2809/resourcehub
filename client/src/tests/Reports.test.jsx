import { test, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import Reports from '../pages/admin/Reports'
import api from '../services/api'
import toast from 'react-hot-toast'

vi.mock('../services/api', () => ({ default: { get: vi.fn() } }))
vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ user: { role: 'admin' } }) }))
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn() } }))
const counts = { total: 26, upcoming: 20, completed: 4, ongoing: 1, cancelled: 1 }
const result = (page=1, name='Studio') => ({ data: { data: {
  asOf: '2026-01-01T00:00Z', bookings: counts, categories: [{ name:'Desk', count:26 }],
  resources: { page, total:26, totalPages:2, items:[{ _id:'a'.repeat(24), name, category:'Desk', ...counts }] }
} } })
const change = (label,value) => fireEvent.change(screen.getByLabelText(label),{target:{value}})
const click = label => fireEvent.click(screen.getByText(label))
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.resetAllMocks() })

test('validates filters, resets page and exports only applied filters', async () => {
  api.get.mockImplementation(async (_, {params}) => result(params.page))
  render(<Reports />)
  expect(screen.getByText('Export CSV')).toBeDisabled()
  await screen.findByText('Studio')
  click('Next')
  await screen.findByText('Page 2 of 2')
  change('From','2020-01-01')
  change('To','2022-01-01')
  click('Apply')
  expect(screen.getByRole('alert')).toHaveTextContent('366')
  change('To','2020-01-02')
  api.get.mockResolvedValueOnce({data:{data:{items:[],totalPages:0}}})
  click(/All resources ▾/)
  click(/Studio · a{24}/)
  expect(screen.getByRole('button',{name:'Resource · Studio'})).toHaveFocus()
  click('Apply')
  await screen.findByText('Page 1 of 2')
  expect(screen.getByText(/23:59:59.999 IST · Studio/)).toBeVisible()
  click('Clear resource')
  change('To','2020-01-03')
  const revoke = vi.fn()
  vi.stubGlobal('URL',class extends URL {
    static createObjectURL = () => 'blob:test'
    static revokeObjectURL = revoke
  })
  vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(() => {})
  api.get.mockResolvedValueOnce({ data:new Blob(['csv']) })
  click('Export CSV')
  await waitFor(() => expect(revoke).toHaveBeenCalledWith('blob:test'))
  expect(api.get).toHaveBeenLastCalledWith('/dashboard/reports.csv',expect.objectContaining({
    responseType:'blob',params:{from:'2020-01-01',to:'2020-01-02',resourceId:'a'.repeat(24)}
  }))
  api.get.mockRejectedValueOnce({response:{status:413}})
  click('Export CSV')
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/narrow/i)))
})

test('ignores superseded loads and disables empty exports', async () => {
  let finish
  api.get.mockReturnValueOnce(new Promise(resolve => { finish = resolve }))
  const empty = result()
  empty.data.data.resources = {items:[],page:1,total:0,totalPages:0}
  api.get.mockResolvedValueOnce(empty)
  render(<Reports />)
  change('From',screen.getByLabelText('To').value)
  click('Apply')
  await screen.findByText('No matching bookings.')
  finish(result())
  await waitFor(() => expect(api.get.mock.calls[0][1].signal.aborted).toBe(true))
  expect(screen.getByText('Export CSV')).toBeDisabled()
  expect(screen.queryByText('Studio')).toBeNull()
})
