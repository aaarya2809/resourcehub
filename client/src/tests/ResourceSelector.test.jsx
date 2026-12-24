import { test, vi, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import ResourceSelector from '../components/common/ResourceSelector'
import { listResources } from '../services/resourceService'

vi.mock('../services/resourceService', () => ({ listResources: vi.fn() }))

test('lazy search cancels stale pages, scopes by role and restores focus', async () => {
  const choose = vi.fn()
  listResources.mockReturnValueOnce(new Promise(() => {}))
    .mockResolvedValue({ items:[{ _id:'a', name:'Lab', location:'East' }], totalPages:2 })
  const view = render(<ResourceSelector onChange={choose} />)
  expect(listResources).not.toHaveBeenCalled()
  const trigger = screen.getByText(/All resources/)
  fireEvent.click(trigger)
  const input = screen.getByRole('searchbox')
  fireEvent.change(input,{target:{value:'East'}})
  fireEvent.keyDown(input,{key:'Enter'})
  expect(listResources.mock.calls[0][1].aborted).toBe(true)
  fireEvent.click(await screen.findByText('Next resources'))
  expect(listResources.mock.lastCall[0]).toEqual({page:2,limit:12,status:'active',search:'East'})
  view.rerender(<ResourceSelector admin onChange={choose} />)
  expect(listResources.mock.lastCall[0].status).toBe('all')
  fireEvent.click(await screen.findByText('Lab · East'))
  expect(choose).toHaveBeenCalledWith({id:'a',name:'Lab · East'})
  expect(trigger).toHaveFocus()
  fireEvent.click(trigger)
  fireEvent.keyDown(screen.getByRole('searchbox'),{key:'Escape'})
  expect(trigger).toHaveFocus()
})
