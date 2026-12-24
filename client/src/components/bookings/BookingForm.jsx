import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import ConfirmDialog from '../common/ConfirmDialog'
import { interval, formatIST } from '../../utils/bookingTime'
import { availability, createBooking, message } from '../../services/bookingService'

export default function BookingForm({item,admin}) {
  const [fields,setFields] = useState(['','','',''])
  const [feedback,setFeedback] = useState('')
  const [review,setReview] = useState(null)
  const [busy,setBusy] = useState(false)
  const [done,setDone] = useState(false)
  const check = useRef()
  const locked = useRef(false)
  useEffect(() => () => check.current?.abort(), [])

  async function inspect(confirming) {
    check.current?.abort()
    setFeedback('')
    let times
    try { times = interval(fields) }
    catch (error) { return setFeedback(error.message) }
    if (confirming) return setReview(times)
    const controller = new AbortController()
    check.current = controller
    setFeedback('Checking…')
    try {
      const result = await availability(item._id,times,controller.signal)
      if (!controller.signal.aborted) setFeedback(result.available ? 'Available' : 'Unavailable')
    } catch (error) {
      if (!controller.signal.aborted) setFeedback(message(error))
    }
  }

  async function submit() {
    if (locked.current) return
    let times
    try { times = interval(fields) }
    catch (error) {
      setReview(null)
      return setFeedback(error.message)
    }
    locked.current = true
    setBusy(true)
    try {
      await createBooking({resourceId:item._id,...times})
      setDone(true)
      toast.success('Booking confirmed')
    } catch (error) {
      setFeedback(message(error,true))
      locked.current = false
    } finally {
      setBusy(false)
      setReview(null)
    }
  }

  const history = <Link className="underline text-indigo-700" to={admin ? '/admin/bookings' : '/bookings'}>
    {admin ? 'Manage Bookings' : 'My Bookings'}
  </Link>
  if (done) return <p className="panel" role="status">Booking confirmed. {history}</p>
  return <section className="panel space-y-4">
    <h2 className="text-xl font-bold">Reserve in India Standard Time (IST)</h2>
    <p>Availability can change. Your slot is secured only after confirmation succeeds.</p>
    <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
      {['Start date','Start time','End date','End time'].map((label,i) =>
        <label key={label}>{label}<input required type={i%2 ? 'time' : 'date'} value={fields[i]}
          onChange={event => {
            check.current?.abort()
            setFeedback('')
            setFields(fields.map((v,j) => i === j ? event.target.value : v))
          }} /></label>)}
      <button disabled={feedback === 'Checking…'} onClick={() => inspect(false)}>Check availability</button>
      <button className="primary" onClick={() => inspect(true)}>Review booking</button>
    </fieldset>
    <p role="status">{feedback}</p>
    {history}
    {review && <ConfirmDialog title="Review booking" busy={busy} close={() => setReview(null)}>
      <p>{item.name} · {item.location}</p>
      <p>{formatIST(review.startAt)} – {formatIST(review.endAt)}</p>
      <button className="primary mt-4" disabled={busy} onClick={submit}>Confirm booking</button>
    </ConfirmDialog>}
  </section>
}
