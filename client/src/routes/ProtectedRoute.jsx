import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute({ guest = false }) {
  const { pending, error, retry, user } = useAuth()
  if (pending) return <p role="status">Checking session…</p>
  if (error) return <main role="alert">Session unavailable. <button onClick={retry}>Try again</button></main>
  if (guest && user) return <Navigate replace to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} />
  if (!guest && !user) return <Navigate replace to="/login" />
  return <Outlet />
}
