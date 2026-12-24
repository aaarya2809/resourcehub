import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useDashboard } from '../../hooks/useDashboard'
import SummaryCards from '../../components/dashboard/SummaryCards'
import ReservationList from '../../components/dashboard/ReservationList'
import LoadState from '../../components/dashboard/LoadState'
import CountChart from '../../components/dashboard/CountChart'

export default function AdminDashboard() {
  const { user } = useAuth()
  const state = useDashboard('admin')
  const { data } = state
  return <>
    <h1>Admin dashboard</h1>
    <p>Welcome, {user.name}.</p>
    <div className="flex flex-wrap gap-4 items-center">
      <Link className="primary" to="/admin/reports">Reports</Link>
      <Link to="/admin/resources">Manage Resources</Link>
      <Link to="/admin/bookings">Manage Bookings</Link>
    </div>
    {!data ? <LoadState {...state} /> : <>
      <SummaryCards bookings={data.bookings} extra={{ 'Total users': data.totalUsers,
        'Total resources': data.resources.total, 'Active resources': data.resources.active,
        'Inactive resources': data.resources.inactive }} />
      <div className="grid gap-4 lg:grid-cols-2">
        <ReservationList title="Upcoming reservations" rows={data.upcomingReservations} asOf={data.asOf} />
        <ReservationList title="Recent activity" rows={data.recent} asOf={data.asOf} empty="No bookings yet." />
        <CountChart title="Daily creations" rows={data.activity} unit="bookings per day (30 days, IST)" />
        <CountChart title="Booking status" rows={['Upcoming','Ongoing','Completed','Cancelled'].map(name =>
          ({ name, count: data.bookings[name.toLowerCase()] }))} />
        <CountChart title="Resource categories" rows={data.categories} unit="resources" />
        <CountChart title="Top resources" rows={data.topResources} />
      </div>
    </>}
  </>
}
