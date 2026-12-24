import { NavLink } from 'react-router-dom'
import { ChartColumn, LayoutDashboard, Library, SlidersHorizontal } from 'lucide-react'

export default function Sidebar({ admin, close }) {
  const links = [[admin ? '/admin/dashboard' : '/dashboard', 'Dashboard', <LayoutDashboard size={18} />],
    ['/resources', 'Resources', <Library size={18} />]]
  if (admin) links.push(['/admin/resources', 'Manage Resources', <SlidersHorizontal size={18} />])
  links.push(admin ? ['/admin/bookings','Manage Bookings',<Library size={18} />]
    : ['/bookings','My Bookings',<Library size={18} />])
  if (admin) links.push(['/admin/reports', 'Reports', <ChartColumn size={18} />])
  return <nav aria-label="Main" className="grid gap-2">
    {links.map(([path, label, icon]) => <NavLink key={path} to={path} onClick={close}
      className={({ isActive }) => 'flex items-center gap-3 rounded-xl px-4 py-3 font-medium ' +
        (isActive ? 'bg-indigo-700 text-white' : 'hover:bg-indigo-50 text-slate-700')}>
      {icon}{label}
    </NavLink>)}
  </nav>
}
