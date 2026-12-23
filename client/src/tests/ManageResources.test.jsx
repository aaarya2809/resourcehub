import { beforeEach, afterEach, vi, test, expect } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import ManageResources from '../pages/admin/ManageResources'
import api from '../services/api'

vi.mock('../services/api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn() } }))
const fields = { name: 'Studio', category: 'Workspace', capacity: 4, location: 'East', description: 'Quiet', amenities: ['Desk'] }
const ok = { data: { data: {} } }
function open(isActive = true) {
  const items = [{ ...fields, _id: 'abc', isActive }]
  api.get.mockResolvedValue({ data: { data: { items, total: 1, totalPages: 1, page: 1 } } })
  render(<MemoryRouter><ManageResources /></MemoryRouter>)
}
beforeEach(() => {
  vi.resetAllMocks()
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
})
afterEach(() => {
  delete HTMLDialogElement.prototype.showModal
  delete HTMLDialogElement.prototype.close
})
const click = async name => userEvent.click(await screen.findByRole('button', { name }))
const config = { headers: { 'X-ResourceHub-Request': '1' } }

test('validates and retains input after create failure', async () => {
  open()
  api.post.mockRejectedValueOnce(Error()).mockResolvedValueOnce(ok)
  await click('Add resource')
  await click('Save')
  expect(screen.getByText('Enter a name')).toBeVisible()
  const form = within(screen.getByRole('dialog'))
  for (const [label, value] of Object.entries({ Name: 'Studio', Category: 'Workspace', Capacity: '4', Location: 'East', Description: 'Quiet', Amenities: 'Desk' })) {
    fireEvent.change(form.getByLabelText(label), { target: { value } })
  }
  await click('Save')
  expect(await screen.findByText('Save failed. Try again.')).toBeVisible()
  expect(form.getByLabelText('Name')).toHaveValue('Studio')
  await click('Save')
  expect(api.post).toHaveBeenLastCalledWith('/resources', fields, config)
  expect(await screen.findByText('Resource created.')).toBeVisible()
})

test('edit locks submission and distinguishes refresh failure', async () => {
  open()
  let finish
  api.patch.mockReturnValueOnce(new Promise(resolve => { finish = resolve }))
  await click('Edit Studio')
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Lab' } })
  await click('Save')
  expect(screen.getByText('Saving…')).toBeDisabled()
  fireEvent.submit(screen.getByLabelText('Name').form)
  expect(api.patch).toHaveBeenCalledTimes(1)
  expect(api.patch).toHaveBeenCalledWith('/resources/abc', { ...fields, name: 'Lab' }, config)
  api.get.mockRejectedValueOnce(Error())
  finish(ok)
  expect(await screen.findByText(/Refresh failed/)).toBeVisible()
  await click('Retry')
  expect(await screen.findByText('Studio')).toBeVisible()
})

test('dialog cancellation restores keyboard focus', async () => {
  open()
  await click('Edit Studio')
  fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }))
  expect(screen.getByRole('button', { name: 'Edit Studio' })).toHaveFocus()
})

test.each([true,false])('confirms explicit change from %s', async active => {
  open(active)
  const action = active ? 'Deactivate Studio' : 'Activate Studio'
  await click(action)
  await click('Cancel')
  expect(api.patch).not.toHaveBeenCalled()
  await click(action)
  api.patch.mockRejectedValueOnce(Error()).mockResolvedValueOnce(ok)
  await click('Confirm')
  expect(await screen.findByText('Save failed. Try again.')).toBeVisible()
  await click('Confirm')
  expect(api.patch).toHaveBeenLastCalledWith('/resources/abc/status', { isActive: !active }, config)
  expect(api.get).toHaveBeenCalledTimes(2)
})
