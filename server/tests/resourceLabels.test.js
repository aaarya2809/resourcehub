import { expect, test, vi } from 'vitest'
import { resourceLabels } from '../src/services/resourceLabels.js'

test('one scoped projection for repeated resources, none for empty pages', async () => {
  const find = vi.fn(() => ({ lean: async () => [{ _id:'a', name:'Lab', location:'East' }] }))
  const db = { models: { Resource: { find } } }
  await resourceLabels(db, [], false)
  expect(find).not.toHaveBeenCalled()
  const rows = Array.from({ length:50 }, () => ({ resource:'a' }))
  const labels = await resourceLabels(db, rows, false, true)
  expect(find).toHaveBeenCalledTimes(1)
  expect(find).toHaveBeenCalledWith({ _id:{ $in:['a'] }, isActive:true }, 'name location')
  expect(labels.get('a')).toBe('Lab · East')
  await resourceLabels(db, rows, true)
  expect(find).toHaveBeenLastCalledWith({ _id:{ $in:['a'] } }, 'name')
})
