import { useState } from 'react'
import ResourceSelector from '../common/ResourceSelector'
import { instant, formatIST } from '../../utils/bookingTime'

export default function BookingFilters({apply,limit,admin,history,filters}) {
  const [selected, select] = useState(null)
  const [applied, setApplied] = useState('')
  const [error,setError] = useState('')
  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const filters = {status:form.get('status'),resourceId:form.get('resourceId').trim()}
    try {
      for (const name of ['From','To']) {
        const date = form.get(name)
        const time = form.get(name+'Time')
        if (date || time) filters[name.toLowerCase()] = instant(date,time)
      }
      if (filters.from >= filters.to) throw Error('From must precede To.')
      setError('')
      setApplied(selected?.name)
      apply(filters)
    } catch (e) { setError(e.message) }
  }
  return <form className="panel grid gap-3 sm:grid-cols-2 lg:grid-cols-3" onSubmit={submit}
    onReset={() => { select(null); setApplied(''); setError(''); apply({},12) }}>
    <ResourceSelector admin={admin} history={history} value={selected} onChange={select} />
    <p className="col-span-full order-last text-sm text-slate-700" aria-live="polite">
      Applied · {applied || 'All resources'} · {filters.status || 'All statuses'} · Overlaps {filters.from ? formatIST(filters.from) : 'any start'} – {filters.to ? formatIST(filters.to) : 'any end'}
    </p>
    <label>Status<select name="status"><option value="">All</option>
      <option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option>
    </select></label>
    <label>Per page<select value={limit} onChange={e => apply(null,Number(e.target.value))}>
      {[12,24,50].map(n => <option key={n}>{n}</option>)}
    </select></label>
    {['From','To'].map(name => <div key={name}>
      <label>{name} date (IST)<input type="date" name={name} /></label>
      <label>{name} time (IST)<input type="time" name={name+'Time'} /></label>
    </div>)}
    <div className="flex flex-wrap gap-3 items-center"><button className="primary">Apply filters</button>
      <button type="reset">Clear</button></div>
    {error && <p role="alert">{error}</p>}
  </form>
}
