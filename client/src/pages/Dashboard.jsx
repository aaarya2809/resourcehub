import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useDashboard } from '../hooks/useDashboard'
import SummaryCards from '../components/dashboard/SummaryCards'
import ReservationList from '../components/dashboard/ReservationList'
import LoadState from '../components/dashboard/LoadState'

export default function Dashboard() {
  const { user } = useAuth()
  const state = useDashboard('me')
  const { data } = state
  return <>
    <h1>Dashboard</h1>
    <p>Welcome, {user.name}.</p>
    <div className="flex flex-wrap gap-4 items-center">
      <Link className="primary" to="/resources">Book a Resource</Link>
      <Link to="/resources">Browse Resources</Link>
      <Link to="/bookings">My Bookings</Link>
    </div>
    <p>Choose a resource first, then select a booking time.</p>
    {!data ? <LoadState {...state} /> : <>
      <SummaryCards bookings={data.bookings} extra={{ 'Active resources': data.activeResources }} />
      <ReservationList title="Next reservation" asOf={data.asOf} rows={data.nextReservation ? [data.nextReservation] : []} />
      <ReservationList title="Recent activity" asOf={data.asOf} rows={data.recent} empty="Choose a resource to make your first booking." />
    </>}
  </>
}
