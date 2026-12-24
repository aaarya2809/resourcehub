import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { useDashboard } from '../../hooks/useDashboard'
import { exportReport } from '../../services/dashboardService'
import { formatIST } from '../../utils/bookingTime'
import LoadState from '../../components/dashboard/LoadState'
import SummaryCards from '../../components/dashboard/SummaryCards'
import CountChart from '../../components/dashboard/CountChart'
import ResourceSelector from '../../components/common/ResourceSelector'
import Pagination from '../../components/common/Pagination'

function defaults() {
  const now = Date.now() + 330*60000
  const date = days => new Date(now-days*86400000).toISOString().slice(0,10)
  return { from: date(29), to: date(0) }
}

function validate({ from, to, resourceId }) {
  for (const date of [from,to]) {
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || date.startsWith('0000') ||
      !Number.isFinite(Date.parse(date)) || !new Date(date).toISOString().startsWith(date))
      return 'Enter two valid dates.'
  }
  if (from > to || Date.parse(to)-Date.parse(from) > 365*86400000)
    return 'Choose an ordered range of at most 366 days.'
  if (resourceId && !/^[a-f0-9]{24}$/i.test(resourceId)) return 'Use a 24-character hexadecimal resource ID.'
}

function resourceName(row) {
  return row.name && row.name !== 'Unknown' ? row.name : 'Resource unavailable'
}

function ResourceTable({ resources, change }) {
  const columns = ['Total','Upcoming','Ongoing','Completed','Cancelled']
  if (!resources.total) return <p>No matching bookings.</p>
  return <section className="panel space-y-4">
    <div role="region" tabIndex={0} aria-label="Resource totals" className="overflow-x-auto">
      <table className="w-full text-left text-sm [&_td]:p-2 [&_th]:p-2">
        <caption className="text-left text-lg font-semibold">Bookings by resource</caption>
        <thead><tr>{['Resource','Category',...columns].map(label => <th key={label}>{label}</th>)}</tr></thead>
        <tbody>{resources.items.map(row => <tr className="border-t border-indigo-100" key={row._id}>
          <th scope="row">{resourceName(row)}<small className="block text-slate-500">{row._id}</small></th>
          <td>{row.category}</td>
          {columns.map(label => <td key={label}>{row[label.toLowerCase()]}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <Pagination data={resources} change={change} />
  </section>
}

export default function Reports() {
  const [selected, select] = useState(null)
  const [applied, setApplied] = useState('')
  const [filters, setFilters] = useState(defaults)
  const [page, setPage] = useState(1)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(null)
  useEffect(() => () => pending.current?.abort(), [])
  const state = useDashboard('reports', { ...filters, page })
  const { data } = state

  function apply(event) {
    event.preventDefault()
    if (pending.current) return
    const draft = Object.fromEntries(new FormData(event.currentTarget))
    draft.resourceId = draft.resourceId.trim()
    if (!draft.resourceId) delete draft.resourceId
    const error = validate(draft)
    setMessage(error || '')
    if (error) return
    setApplied(selected?.name)
    setFilters(draft)
    setPage(1)
    state.retry()
  }

  async function download() {
    if (pending.current) return
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    try {
      await exportReport(filters, controller.signal)
    } catch (error) {
      if (!controller.signal.aborted) toast.error(error.response?.status === 413 ?
        'Export exceeds 5,000 resources. Narrow the filters.' : 'CSV export failed. Try again.')
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  return <>
    <h1>Reports</h1>
    <p>Includes cancelled bookings. Reservation start dates are inclusive in IST.</p>
    <form className="panel grid gap-4 sm:grid-cols-2 xl:grid-cols-4 items-end" onSubmit={apply} noValidate>
      <label>From<input type="date" name="from" defaultValue={filters.from} /></label>
      <label>To<input type="date" name="to" defaultValue={filters.to} /></label>
      <ResourceSelector admin value={selected} onChange={select}
        history={data?.resources.items.map(row => ({ id:row._id, name:resourceName(row) }))} />
      <button className="primary" disabled={busy}>Apply</button>
      {message && <p role="alert" className="text-red-700 sm:col-span-2">{message}</p>}
    </form>
    <p aria-live="polite">Applied range {filters.from} 00:00 – {filters.to} 23:59:59.999 IST · {applied || 'All resources'}</p>
    <button disabled={busy || !data?.resources.total} onClick={download}>{busy ? 'Exporting…' : 'Export CSV'}</button>
    {!data ? <LoadState {...state} /> : <>
      <p>As of {formatIST(data.asOf)}. Export recalculates all pages at download time.</p>
      <SummaryCards bookings={data.bookings} />
      <CountChart title="Bookings by category" rows={data.categories} />
      <ResourceTable resources={data.resources} change={(_, next) => setPage(next)} />
    </>}
  </>
}
