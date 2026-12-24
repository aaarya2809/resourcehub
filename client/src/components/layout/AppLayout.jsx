import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Layers } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth'
import Sidebar from './Sidebar'
import ConfirmDialog from '../common/ConfirmDialog'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const admin = user.role === 'admin'
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const close = () => setOpen(false)
  async function leave() {
    if (busy) return
    setBusy(true)
    try {
      await logout()
      toast.success('Signed out')
    } catch {
      toast.error('Sign out failed. Try again.')
      setBusy(false)
    }
  }
  return <div className="workspace min-h-screen bg-slate-50">
    <a href="#content" className="sr-only focus:not-sr-only">Skip to content</a>
    <header className="flex flex-wrap items-center gap-4 bg-white border-b border-slate-200 p-5">
      <span className="flex gap-2 font-bold text-indigo-800 text-xl mr-auto"><Layers />ResourceHub</span>
      <button aria-expanded={open} aria-haspopup="dialog" className="md:hidden" onClick={() => setOpen(true)}>Menu</button>
      <details className="relative" onKeyDown={event => {
        if (event.key === 'Escape') {
          event.currentTarget.open = false
          event.currentTarget.querySelector('summary').focus()
        }
      }}>
        <summary className="cursor-pointer py-2">Profile</summary>
        <p className="absolute right-0 z-10 panel w-48">{user.name} · {admin ? 'Administrator' : 'Member'}</p>
      </details>
      <button disabled={busy} onClick={leave}>{busy ? 'Signing out…' : 'Sign out'}</button>
    </header>
    <div className="md:grid md:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="hidden md:block p-4 bg-white border-r border-slate-200"><Sidebar admin={admin} /></aside>
      {open && <ConfirmDialog drawer title="ResourceHub" close={close}><Sidebar admin={admin} close={close} /></ConfirmDialog>}
      <main id="content" tabIndex={-1} className="p-5 md:p-9 space-y-6 max-w-7xl w-full mx-auto"><Outlet /></main>
    </div>
  </div>
}
