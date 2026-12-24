import { useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useCatalogue } from '../../hooks/useResources'
import { saveResource, setStatus } from '../../services/resourceService'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import ResourceForm from '../../components/resources/ResourceForm'
import ResourceFilters from '../../components/resources/ResourceFilters'
import Pagination from '../../components/common/Pagination'

function Rows({ list, open }) {
  const { data, search } = list
  if (data.page > Math.max(1, data.totalPages)) {
    const next = new URLSearchParams(search)
    next.set('page', Math.max(1, data.totalPages))
    return <Navigate replace to={'?'+next} />
  }
  const columns = ['Name','Category','Location','Capacity','Status','Actions']
  return <>
    <div className="hidden xl:grid grid-cols-6 px-5 text-sm text-slate-600">
      {columns.map(label => <span key={label}>{label}</span>)}
    </div>
    {!data.items.length && <p>No matching resources</p>}
    {data.items.map(item => {
      const action = item.isActive ? 'Deactivate' : 'Activate'
      const cells = [item.name, item.category, item.location, item.capacity, item.isActive ? 'Active' : 'Inactive']
      return <article key={item._id} className="panel grid gap-3 sm:grid-cols-2 xl:grid-cols-6 items-center">
        {cells.map((value, i) => <p key={columns[i]}>
          <span className="block text-sm font-medium text-slate-600 xl:sr-only">{columns[i]}</span>{value}
        </p>)}
        <div className="grid justify-items-start gap-2">
          <button aria-label={'Edit '+item.name} onClick={() => open({ item, title: 'Edit resource' })}>Edit</button>
          <button aria-label={action+' '+item.name} onClick={() => open({ item, title: action+' '+item.name+'?', status: true })}>{action}</button>
        </div>
      </article>
    })}
    <Pagination data={data} change={list.change} />
  </>
}

export default function ManageResources() {
  const list = useCatalogue(true)
  const [dialog, setDialog] = useState(null)
  const [notice, announce] = useState('')
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  function open(next) {
    setFailed(false)
    announce('')
    setDialog(next)
  }
  async function save(fields) {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setFailed(false)
    const { item, status } = dialog
    try {
      if (status) await setStatus(item._id, !item.isActive)
      else await saveResource(item?._id, fields)
      setDialog(null)
      announce(status ? (item.isActive ? 'Resource deactivated.' : 'Resource activated.') :
        item ? 'Resource updated.' : 'Resource created.')
      list.retry()
    } catch {
      setFailed(true)
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return <>
    <div className="flex flex-wrap gap-4 justify-between">
      <h1>Manage resources</h1>
      <button className="primary" onClick={() => open({ title: 'Add resource' })}>Add resource</button>
    </div>
    <ResourceFilters admin filters={list.filters} apply={list.apply} clear={list.clear} />
    <p role="status">{notice}</p>
    {list.loading && <p>Loading…</p>}
    {list.error && <p role="alert">{notice ? 'Refresh failed.' : 'Could not load resources.'} <button onClick={list.retry}>Retry</button></p>}
    {list.data && <Rows list={list} open={open} />}
    {dialog && <ConfirmDialog title={dialog.title} busy={busy} close={() => setDialog(null)}>
      {failed && <p role="alert">Save failed. Try again.</p>}
      {dialog.status ? <button className="primary" disabled={busy} onClick={() => save()}>Confirm</button> :
        <ResourceForm item={dialog.item} save={save} busy={busy} />}
    </ConfirmDialog>}
  </>
}
