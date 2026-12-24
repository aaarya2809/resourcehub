import { expect, test } from 'vitest'
import { instant, phase } from '../utils/bookingTime'

test('IST midnight maps to the prior UTC day and rejects rolled dates', () => {
  expect(instant('2028-03-01','00:00')).toBe('2028-02-29T18:30:00.000Z')
  expect(() => instant('2027-02-29','12:00')).toThrow(/IST/)
})

test('booking phases use an exclusive end and cancellation takes precedence', () => {
  const row = { startAt: instant('2028-01-01','00:00'), endAt: instant('2028-01-01','01:00') }
  expect(phase(row, Date.parse(row.startAt))).toBe('Ongoing')
  expect(phase(row, Date.parse(row.endAt))).toBe('Completed')
  expect(phase({ ...row, status: 'cancelled' }, Date.parse(row.startAt))).toBe('Cancelled')
})
