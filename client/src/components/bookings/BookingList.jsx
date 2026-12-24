import { useRef, useState } from 'react'
import { useBookings,useClock } from '../../hooks/useBookings'
import { cancelBooking,message } from '../../services/bookingService'
import { phase,formatIST } from '../../utils/bookingTime'
import ConfirmDialog from '../common/ConfirmDialog'
import Pagination from '../common/Pagination'
import BookingFilters from './BookingFilters'
import BookingDetails,{ Summary } from './BookingDetails'

const empty = []
const eligible = (row,now) => row.status === 'confirmed' && phase(row,now) === 'Upcoming'

export default function BookingList({admin}) {
  const [query,setQuery] = useState({page:1,limit:12})
  const [revision,refresh] = useState(0)
  const [open,setOpen] = useState(null)
  const [target,setTarget] = useState(null)
  const [busy,setBusy] = useState(false)
  const [notice,setNotice] = useState('')
  const lock = useRef(false)
  const {data,error} = useBookings(query,revision)
  const history = Array.from(new Map(data?.items.map(row => [row.resource, {
    id: row.resource, name: row.resourceLabel || 'Resource unavailable'
  }])).values())
  const now = useClock(data?.items || empty)
  const {page,limit,...filters} = query
  const last = Math.max(1,data?.totalPages || 1)
  if (data && page > last) setQuery({...query,page:last})

  function change(next) {
    setOpen(null)
    setNotice('')
    setQuery(next)
    refresh(n => n+1)
  }
  async function cancel() {
    if (lock.current) return
    if (!eligible(target,Date.now())) {
      setTarget(null)
      setNotice('This booking has already started.')
      return
    }
    lock.current = true
    setBusy(true)
    try {
      await cancelBooking(target._id)
      setNotice('Booking cancelled.')
      refresh(n => n+1)
    } catch (e) {
      setNotice(message(e,true))
      if ([404,409].includes(e.response?.status)) refresh(n => n+1)
    } finally {
      setBusy(false)
      lock.current = false
      setTarget(null)
    }
  }
  return <div className="space-y-4">
    <h1>{admin ? 'Manage Bookings' : 'My Bookings'}</h1>
    <BookingFilters admin={admin} history={history} filters={filters} limit={limit} apply={(values,size=limit) =>
      change({...(values ?? filters),page:1,limit:size})} />
    <p role="status">{notice}</p>
    {error ? <p role="alert">{message(error)} <button onClick={() => refresh(n => n+1)}>Retry</button></p>
      : !data ? <p role="status">Loading bookings…</p> : <>
        {!data.items.length && <p>{Object.values(filters).some(Boolean) ? 'No matching bookings' : 'No bookings yet'}</p>}
        {data.items.map(row => <article key={row._id} className="panel space-y-2">
          <h2 className="font-bold">{row.resourceLabel || 'Resource unavailable'}</h2>
          <Summary row={row} admin={admin} now={now} />
          <div className="flex gap-4">
            <button aria-expanded={open === row._id}
              onClick={() => setOpen(open === row._id ? null : row._id)}>Details</button>
            {eligible(row,now) && <button onClick={() => setTarget(row)}>Cancel booking</button>}
          </div>
          {open === row._id && <BookingDetails id={open} admin={admin} now={now} />}
        </article>)}
        <Pagination data={data} change={(_,page) => change({...query,page})} />
      </>}
    {target && <ConfirmDialog title="Cancel booking?" busy={busy} close={() => setTarget(null)}>
      <p>{target.resourceLabel || 'Resource unavailable'}</p>
      <p>{formatIST(target.startAt)} – {formatIST(target.endAt)}</p>
      <button className="primary mt-4" disabled={busy} onClick={cancel}>{busy ? 'Cancelling…' : 'Confirm cancellation'}</button>
    </ConfirmDialog>}
  </div>
}
