import { expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../pages/Welcome'
import api from '../services/api'

vi.mock('../services/api', () => ({ default: { get: vi.fn() } }))

test('renders welcome and reports API status', async () => {
  api.get.mockResolvedValueOnce({ data: { data: { status: 'ok' } } })
  render(<App />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ResourceHub')
  expect(await screen.findByText('API online')).toBeVisible()
  expect(api.get).toHaveBeenCalledWith('/health', expect.any(Object))
})

test('recovers from an unreachable server', async () => {
  api.get.mockRejectedValueOnce(new Error()).mockResolvedValueOnce({ data: { data: { status: 'ok' } } })
  render(<App />)
  expect(await screen.findByText('API unreachable')).toBeVisible()
  await userEvent.click(screen.getByRole('button'))
  expect(await screen.findByText('API online')).toBeVisible()
})
