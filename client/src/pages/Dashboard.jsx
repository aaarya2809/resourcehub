import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import AuthLayout from '../components/layout/AuthLayout'

export default function Dashboard({ admin = false }) {
  const { user, logout } = useAuth()
  const [busy, setBusy] = useState(false)
  async function leave() {
    setBusy(true)
    try {
      await logout()
      toast.success('Signed out')
    } catch {
      toast.error('Sign out failed. Try again.')
      setBusy(false)
    }
  }
  return <AuthLayout title={admin ? 'Admin dashboard' : 'Dashboard'}>
    <p className="break-words">Welcome, {user.name}. {admin ? 'Management tools' : 'Booking tools'} are coming soon.</p>
    {user.role === 'admin' && <Link className="block text-indigo-700 underline" to={admin ? '/dashboard' : '/admin/dashboard'}>
      {admin ? 'Dashboard' : 'Admin dashboard'}
    </Link>}
    <button disabled={busy} onClick={leave} className="rounded-xl bg-indigo-700 px-5 py-3 text-white">{busy ? 'Signing out…' : 'Sign out'}</button>
  </AuthLayout>
}
