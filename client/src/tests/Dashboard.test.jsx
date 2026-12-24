import { test, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext } from '../hooks/useAuth'
import Dashboard from '../pages/Dashboard'
import AdminDashboard from '../pages/admin/AdminDashboard'
import api from '../services/api'

vi.mock('../services/api', () => ({ default: { get: vi.fn() } }))
const row = { _id: '1', resourceName: 'Studio', startAt: '2020-01-01T01:00Z', endAt: '2020-01-01T02:00Z' }
const data = { asOf: row.startAt, activeResources: 19, recent: [row],
  bookings: { total: 10, upcoming: 4, ongoing: 1, completed: 3, cancelled: 2 } }
function open(admin = false) {
  render(<MemoryRouter><AuthContext.Provider value={{ user: { name: 'A', role: admin ? 'admin' : 'user' } }}>
    {admin ? <AdminDashboard /> : <Dashboard />}
  </AuthContext.Provider></MemoryRouter>)
}
test('personal snapshot and selection shortcuts', async () => {
  api.get.mockResolvedValueOnce({ data: { data: { ...data, nextReservation: row } } })
  open()
  expect(screen.getByText(/Loading/)).toBeVisible()
  expect(await screen.findByText('19')).toBeVisible()
  expect(screen.getAllByText('Studio')).toHaveLength(2)
  expect(screen.getAllByRole('definition')).toHaveLength(6)
  expect(screen.getByText('Book a Resource')).toHaveAttribute('href','/resources')
  expect(screen.getByText('My Bookings')).toHaveAttribute('href','/bookings')
})
test('admin retry, charts and empty reservations', async () => {
  api.get.mockRejectedValueOnce(Error()).mockResolvedValueOnce({ data: { data: {
    ...data, totalUsers: 33, resources: { total: 22, active: 20, inactive: 2 },
    upcomingReservations: [], activity: [], categories: [], topResources: [{name:'Hall',count:8}]
  } } })
  open(true)
  fireEvent.click(await screen.findByText('Retry'))
  expect(await screen.findByText('33')).toBeVisible()
  expect(screen.getAllByRole('definition')).toHaveLength(9)
  for (const name of ['Daily creations','Booking status','Resource categories','Top resources'])
    expect(screen.getByRole('heading',{name})).toBeVisible()
  expect(screen.getByText('Hall')).toBeVisible()
  expect(screen.getByText(/No upcoming/)).toBeVisible()
  expect(screen.getByText('Reports')).toHaveAttribute('href','/admin/reports')
})
test.each([[401,'Session expired'],[403,'Access denied'],[429,'Too many requests. Try again later.']])('handles %i', async (status,message) => {
  api.get.mockRejectedValueOnce({response:{status}})
  open()
  expect(await screen.findByText(message)).toBeVisible()
})
