export default function CountChart({ title, rows, unit = 'bookings' }) {
  const max = Math.max(0, ...rows.map(row => row.count))
  return <section className="panel min-w-0">
    <h2 className="text-lg font-semibold">{title}</h2>
    <p className="text-sm text-slate-600"><span className="inline-block w-3 h-3 bg-indigo-600" /> Number of {unit}</p>
    {max === 0 ? <p>No {unit} to display.</p> :
      <ul tabIndex={0} aria-label={title} className="max-h-80 overflow-auto pr-2">
        {rows.map(({ _id, name, count }) => <li key={_id ?? name} className="mt-3">
          <div className="flex justify-between gap-2"><span className="min-w-0 font-medium">{name}</span><b>{count}</b></div>
          <div aria-hidden="true" className="bg-indigo-50 rounded"><div className="rounded h-2.5 bg-linear-to-r from-indigo-700 to-indigo-500"
            style={{ width: count/max*100+'%' }} /></div>
        </li>)}
      </ul>}
  </section>
}
