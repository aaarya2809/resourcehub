import { bookingInput } from '../validators/bookingValidators.js'
import * as bookings from '../services/bookingService.js'

export const handleBooking = action => async (req, res) => {
  const input = bookingInput(req, action)
  const data = await bookings[action](req.User.db, req.user, input)
  res.status(action === 'create' ? 201 : 200).json({ success: true, data })
}
