import { Link } from 'react-router-dom'
import { Users, Microscope, Monitor } from 'lucide-react'

export default function ResourceCard({ item, detail, search = '', booking }) {
  const Icon = { 'Meeting Room': Users, 'Lab Equipment': Microscope, Workspace: Monitor }[item.category] ?? Monitor
  return <article className="panel space-y-4">
    <p className="flex items-center gap-2 text-sm font-medium text-indigo-700"><Icon aria-hidden="true" />{item.category}</p>
    {detail ? <h1>{item.name}</h1> : <h2 className="text-xl font-bold">
      <Link className="hover:underline" to={'/resources/'+item._id+'?'+search}>{item.name}</Link>
    </h2>}
    <p className="whitespace-pre-wrap text-slate-600">{item.description}</p>
    <p>{item.location} · Capacity {item.capacity}</p>
    <ul aria-label="Amenities" className="flex flex-wrap gap-2">
      {item.amenities.map(a => <li key={a} className="rounded-full bg-indigo-50 px-3 py-1 text-sm">{a}</li>)}
    </ul>
    <p className="w-fit rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold">{item.isActive ? 'Active' : 'Inactive'}</p>
    {item.isActive && !booking && <p className="text-sm text-slate-600">Check availability for your date and time when booking.</p>}
    {item.isActive && !booking && <Link className="primary inline-block" to={'/resources/'+item._id+'/book?'+search}>Book</Link>}
  </article>
}
