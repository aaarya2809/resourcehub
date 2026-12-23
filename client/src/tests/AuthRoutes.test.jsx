import { test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import api from '../services/api'

vi.mock('../services/api', () => ({ default: {
  get: vi.fn(), post: vi.fn(), interceptors: { response: { use: vi.fn(), eject: vi.fn() } }
} }))
const anonymous = { response: { status: 401 } }
const counts = (_, { params }) => Promise.resolve({ data: { data: { total: params.status === 'active' ? 16 : 2 } } })
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

const restored = role => ({ data: { data: { name: 'Alex', role } } })
test('member cannot open management directly', async () => {
  api.get.mockResolvedValueOnce(restored('user'))
  open('/admin/resources')
  expect(await screen.findByText('Access denied')).toBeVisible()
})
test('pending and expired session', async () => {
  api.get.mockRejectedValueOnce(anonymous)
  open('/dashboard')
  expect(screen.getByText('Checking session…')).toBeVisible()
  expect(await screen.findByRole('heading')).toHaveTextContent('Sign in')
})

test('network retry and member guard', async () => {
  api.get.mockRejectedValueOnce(Error()).mockResolvedValueOnce(restored('user'))
  open('/admin/dashboard')
  await userEvent.click(await screen.findByText('Try again'))
  expect(await screen.findByRole('heading')).toHaveTextContent('Access denied')
})

test('restores admin and keeps identity until successful logout', async () => {
  api.get.mockResolvedValueOnce(restored('admin')).mockImplementation(counts)
  api.post.mockRejectedValueOnce(Error()).mockResolvedValueOnce({})
  open('/admin/dashboard')
  expect(await screen.findByRole('heading')).toHaveTextContent('Admin dashboard')
  expect(await screen.findByText('16')).toBeVisible()
  expect(await screen.findByText('2')).toBeVisible()
  expect(screen.getByText('Manage Resources')).toHaveAttribute('href', '/admin/resources')
  await userEvent.click(screen.getByText('Sign out'))
  expect(await screen.findByText('Sign out failed. Try again.')).toBeInTheDocument()
  expect(screen.getByRole('heading')).toHaveTextContent('Admin dashboard')
  await userEvent.click(screen.getByText('Sign out'))
  expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeVisible()
})

test('member count retries and profile shows identity', async () => {
  api.get.mockResolvedValueOnce(restored('user')).mockRejectedValueOnce(Error()).mockImplementation(counts)
  open('/dashboard')
  await userEvent.click(await screen.findByText('Retry'))
  expect(await screen.findByText('16')).toBeVisible()
  expect(screen.queryByText('Manage Resources')).toBeNull()
  await userEvent.click(screen.getByText('Profile'))
  expect(screen.getByText('Alex · Member')).toBeVisible()
})
