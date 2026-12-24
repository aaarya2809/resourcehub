import { useState } from 'react'
import { useBookings } from '../../hooks/useBookings'
import { formatIST,phase } from '../../utils/bookingTime'
import { message } from '../../services/bookingService'

export function Summary({row,admin,now}) {
  return <>
    <p>{formatIST(row.startAt)} – {formatIST(row.endAt)}</p>
    <p className="w-fit rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-900">{row.status} · {phase(row,now)}</p>
    {admin && <p>User {row.user}</p>}
    {row.cancelledAt && <p>Cancelled {formatIST(row.cancelledAt)} by {row.cancelledBy}</p>}
  </>
}

export default function BookingDetails({id,admin,now}) {
  const [attempt,retry] = useState(0)
  const {data,error} = useBookings(id,attempt)
  if (error) return <p role="alert">{message(error)} <button onClick={() => retry(attempt+1)}>Retry</button></p>
  if (!data) return <p role="status">Loading details…</p>
  return <section className="rounded-xl bg-indigo-50 p-4">
    <h3>Booking {data._id}</h3>
    <p>Resource {data.resource}</p>
    <Summary row={data} admin={admin} now={now} />
  </section>
}
