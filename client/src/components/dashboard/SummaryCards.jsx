export default function SummaryCards({ bookings, extra = {} }) {
  const values = { ...extra, 'Total bookings': bookings.total, Upcoming: bookings.upcoming,
    Ongoing: bookings.ongoing, Completed: bookings.completed, Cancelled: bookings.cancelled }
  return <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
    {Object.entries(values).map(([label,count]) => <div key={label} className="panel">
      <dt className="text-sm font-medium text-slate-600">{label}</dt><dd className="mt-2 tabular-nums text-2xl sm:text-3xl font-bold text-indigo-700">{count}</dd>
    </div>)}
  </dl>
}
