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
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

test('registration validates, reveals password and sends only signup fields', async () => {
  api.get.mockRejectedValueOnce(anonymous)
  api.post.mockResolvedValueOnce({})
  open('/register')
  const submit = await screen.findByRole('button', { name: 'Create account' })
  await userEvent.click(submit)
  expect(screen.getByRole('alert')).toHaveTextContent('name')
  await userEvent.type(screen.getByLabelText('Name'), 'Alex')
  await userEvent.type(screen.getByLabelText('Email'), 'a@example.org')
  await userEvent.click(submit)
  expect(screen.getByRole('alert')).toHaveTextContent('8 characters')
  await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
  const password = screen.getByLabelText('Password')
  expect(password).toHaveAttribute('type', 'text')
  await userEvent.type(password, 'sample pass')
  await userEvent.click(submit)
  expect(api.post).toHaveBeenCalledWith('/auth/register', { name: 'Alex', email: 'a@example.org', password: 'sample pass' }, { headers: { 'X-ResourceHub-Request': '1' } })
  expect(await screen.findByRole('heading')).toHaveTextContent('Sign in')
})

test('login failure and recovery', async () => {
  api.get.mockRejectedValueOnce(anonymous)
  api.post.mockRejectedValueOnce(anonymous).mockResolvedValueOnce({ data: { data: { name: 'Alex', role: 'admin' } } })
  api.get.mockResolvedValueOnce({ data: { data: {
    totalUsers: 8, resources: { total: 9, active: 6, inactive: 3 },
    bookings: { total: 0, upcoming: 0, ongoing: 0, completed: 0, cancelled: 0 },
    recent: [], upcomingReservations: [], categories: [], activity: [], topResources: []
  } } })
  open('/login')
  await userEvent.type(await screen.findByLabelText('Email'), 'a@example.org')
  await userEvent.type(screen.getByLabelText('Password'), 'sample pass')
  const submit = screen.getByRole('button', { name: 'Sign in' })
  await userEvent.click(submit)
  expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect')
  await userEvent.click(submit)
  expect(await screen.findByRole('heading', { name: 'Admin dashboard' })).toBeVisible()
  expect(await screen.findByText('No bookings yet.')).toBeVisible()
})
