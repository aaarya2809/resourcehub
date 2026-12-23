import { test, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Resources from '../pages/Resources'
import ResourceDetails from '../pages/ResourceDetails'
import api from '../services/api'

vi.mock('../services/api', () => ({ default: { get: vi.fn() } }))
const item = { _id: 'a'.repeat(24), name: 'Studio', category: 'Workspace', location: 'East',
  capacity: 4, description: 'Quiet', amenities: ['Desk'], isActive: true }
const response = data => ({ data: { data } })
function open(path = '/resources') {
  render(<MemoryRouter initialEntries={[path]}><Routes>
    <Route path="/resources" element={<Resources />} />
    <Route path="/resources/:id" element={<ResourceDetails />} />
  </Routes></MemoryRouter>)
}

test('loading, retry, empty state', async () => {
  api.get.mockRejectedValueOnce(Error()).mockResolvedValueOnce(response({ items: [], total: 0, totalPages: 0 }))
  open()
  expect(screen.getByText('Loading…')).toBeVisible()
  await userEvent.click(await screen.findByText('Retry'))
  expect(await screen.findByText('No matching resources')).toBeVisible()
})

test('combines filters, resets pages and returns from details', async () => {
  api.get.mockImplementation(async (url, { params }) => response(params
    ? { items: [item], total: 14, page: params.page, totalPages: 2 } : item))
  open()
  await userEvent.click(await screen.findByText('Next'))
  await userEvent.type(screen.getByLabelText('Search'), 'Stu')
  await userEvent.type(screen.getByLabelText('Location'), 'East')
  await userEvent.selectOptions(screen.getByLabelText('Category'), 'Workspace')
  await userEvent.type(screen.getByLabelText('Minimum capacity'), '2')
  await userEvent.click(screen.getByText('Apply filters'))
  await waitFor(() => expect(api.get).toHaveBeenLastCalledWith('/resources', expect.objectContaining({
    params: { status: 'active', page: 1, search: 'Stu', location: 'East', category: 'Workspace', minCapacity: '2' }
  })))
  await userEvent.click(await screen.findByText('Next'))
  await userEvent.click(await screen.findByText('Studio'))
  expect(await screen.findByText('Desk')).toBeVisible()
  await userEvent.click(screen.getByText('Back to resources'))
  expect(await screen.findByText('Page 2 of 2')).toBeVisible()
  expect(screen.getByLabelText('Search')).toHaveValue('Stu')
  await userEvent.click(screen.getByText('Clear'))
  expect(screen.getByLabelText('Search')).toHaveValue('')
})

test('inactive details stay hidden even for admins', async () => {
  api.get.mockResolvedValueOnce(response({ ...item, isActive: false }))
  open('/resources/'+item._id)
  expect(await screen.findByText('Resource not found')).toBeVisible()
  expect(screen.queryByText('Studio')).toBeNull()
})
