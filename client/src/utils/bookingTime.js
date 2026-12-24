export function instant(date,time) {
  if (/^[1-9]\d{3}-\d\d-\d\d$/.test(date) && /^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    const local = date+'T'+time
    const check = new Date(local+'Z')
    if (Number.isFinite(+check) && check.toISOString().startsWith(local))
      return new Date(local+'+05:30').toISOString()
  }
  throw Error('Enter a valid date and time in IST.')
}

export function interval([a,b,c,d],now = Date.now()) {
  const startAt = instant(a,b)
  const endAt = instant(c,d)
  if (Date.parse(startAt) <= now) throw Error('Choose a future start.')
  if (endAt <= startAt) throw Error('End must be after start.')
  return {startAt,endAt}
}

const formatter = new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'medium'})
export const formatIST = value => formatter.format(new Date(value))+' IST'
export function phase(row,now = Date.now()) {
  if (row.status === 'cancelled') return 'Cancelled'
  if (now < Date.parse(row.startAt)) return 'Upcoming'
  return now < Date.parse(row.endAt) ? 'Ongoing' : 'Completed'
}
