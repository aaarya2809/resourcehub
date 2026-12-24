import ResourceDetails from './ResourceDetails'
import BookingForm from '../components/bookings/BookingForm'
import { useAuth } from '../hooks/useAuth'

export default function BookResource() {
  const { user } = useAuth()
  return <ResourceDetails key={user._id || user.id}>
    {item => <BookingForm item={item} admin={user.role === 'admin'} />}
  </ResourceDetails>
}
