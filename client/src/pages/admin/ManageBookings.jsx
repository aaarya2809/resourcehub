import { useAuth } from '../../hooks/useAuth'
import BookingList from '../../components/bookings/BookingList'

export default function ManageBookings() {
  const {user} = useAuth()
  return <BookingList admin key={user._id || user.id} />
}
