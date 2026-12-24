import api from './api'

const config = { headers: { 'X-ResourceHub-Request': '1' } }
const unwrap = response => response.data.data
export const availability = (id,params,signal) =>
  api.get('/resources/'+id+'/availability',{params,signal}).then(unwrap)
export const createBooking = ({resourceId,startAt,endAt}) =>
  api.post('/bookings',{resourceId,startAt,endAt},config).then(unwrap)
export const cancelBooking = id => api.patch('/bookings/'+id+'/cancel',{},config).then(unwrap)
export const getBooking = (id,signal) => api.get('/bookings/'+id,{signal}).then(unwrap)
export function listBookings(filters,signal) {
  const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v != null && v !== ''))
  return api.get('/bookings',{params,signal}).then(unwrap)
}

export function message(error,write = false) {
  return ({
    400:'Check your booking inputs.',
    401:'Session expired. Sign in again.',
    403:'Permission denied.',
    404:'Resource or booking unavailable.',
    429:'Too many requests. Try again later.',
    409:'Booking conflict. Check history or choose another time.'
  })[error.response?.status] || (write ? 'Outcome uncertain. Check booking history before retrying.' : 'Service unavailable. Try again.')
}
