import { formatIST, phase } from '../../utils/bookingTime'

export default function ReservationList({ title, rows, asOf, empty = 'No upcoming reservations.' }) {
  return <section className="panel">
    <h2 className="font-semibold text-lg">{title}</h2>
    {!rows.length && <p>{empty}</p>}
    <ul className="divide-y divide-indigo-100">{rows.map(row => <li key={row._id} className="py-3 break-words">
      <strong>{row.resourceName}</strong> · {phase(row, Date.parse(asOf))}
      <p className="text-sm text-slate-600">{formatIST(row.startAt)} – {formatIST(row.endAt)}</p>
    </li>)}</ul>
  </section>
}
