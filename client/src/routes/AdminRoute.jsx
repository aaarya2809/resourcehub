import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function AdminRoute() {
  return useAuth().user?.role === 'admin' ? <Outlet /> : <Navigate replace to="/unauthorized" />
}
