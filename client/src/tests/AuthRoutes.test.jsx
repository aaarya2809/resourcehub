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
const counts = async () => ({ data: { data: {
  activeResources: 16, totalUsers: 7, resources: { active: 16, inactive: 2, total: 18 },
  bookings: { total: 0, upcoming: 0, ongoing: 0, completed: 0, cancelled: 0 },
  recent: [], upcomingReservations: [], categories: [], topResources: [], activity: []
} } })
const open = path => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

const restored = role => ({ data: { data: { name: 'Alex', role } } })
test.each([true,false])('booking link checks resource active=%s',async active=>{
  const id = 'a'.repeat(24)
  api.get.mockResolvedValueOnce(restored('user')).mockResolvedValueOnce({data:{data:{
    _id:id,isActive:active,name:'Studio',category:'Workspace',amenities:[]
  }}})
  open('/resources/'+id+'/book?page=2')
  await screen.findByText(active ? 'Studio' : 'Resource not found')
  expect(!!screen.queryByText('Review booking')).toBe(active)
  expect(screen.getByText('Back to resources')).toHaveAttribute('href','/resources?page=2')
})
test('guest booking route requires login', async () => {
  api.get.mockRejectedValueOnce(anonymous)
  open('/resources/'+ 'a'.repeat(24) +'/book')
  expect(await screen.findByRole('heading')).toHaveTextContent('Sign in')
})
test('member cannot open reports directly', async () => {
  api.get.mockResolvedValueOnce(restored('user'))
  open('/admin/reports')
  expect(await screen.findByText('Access denied')).toBeVisible()
})
test('member cannot manage bookings', async () => {
  api.get.mockResolvedValueOnce(restored('user'))
  open('/admin/bookings')
  expect(await screen.findByText('Access denied')).toBeVisible()
})
test('admin history redirects to management', async () => {
  api.get.mockResolvedValueOnce(restored('admin')).mockResolvedValueOnce({data:{data:{items:[],page:1,total:0,totalPages:0}}})
  open('/bookings')
  expect(await screen.findByText('No bookings yet')).toBeVisible()
  expect(screen.getByRole('heading',{name:'Manage Bookings'})).toBeVisible()
})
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
  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Admin dashboard')
  expect(await screen.findByText('16')).toBeVisible()
  expect(await screen.findByText('2')).toBeVisible()
  expect(screen.getAllByText('Manage Resources')[0]).toHaveAttribute('href', '/admin/resources')
  expect(screen.getAllByText('Reports')).toHaveLength(2)
  await userEvent.click(screen.getByText('Sign out'))
  expect(await screen.findByText('Sign out failed. Try again.')).toBeInTheDocument()
  expect(screen.getByRole('heading', {level:1})).toHaveTextContent('Admin dashboard')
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
