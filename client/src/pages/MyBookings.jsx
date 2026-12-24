import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import BookingList from '../components/bookings/BookingList'

export default function MyBookings() {
  const {user} = useAuth()
  return user.role === 'admin' ? <Navigate replace to="/admin/bookings" />
    : <BookingList key={user._id || user.id} />
}
