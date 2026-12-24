import { it, expect } from 'vitest'
import { instant, interval, phase } from '../utils/bookingTime'

it('validates IST calendar and crosses UTC midnight', () => {
  expect(instant('2028-02-29','01:00')).toBe('2028-02-28T19:30:00.000Z')
  expect(() => instant('2027-02-29','12:00')).toThrow()
  expect(() => instant('2028-02-29','24:00')).toThrow()
  const fields = ['2028-02-29','01:00','2028-02-29','01:00']
  expect(() => interval(fields,0)).toThrow()
  fields[3] = '02:00'
  const row = interval(fields,0)
  expect(() => interval(fields,Date.parse(row.startAt))).toThrow()
  expect(phase(row,Date.parse(row.startAt))).toBe('Ongoing')
  expect(phase(row,Date.parse(row.endAt))).toBe('Completed')
  expect(phase({...row,status:'cancelled'},0)).toBe('Cancelled')
})
