import { Route, Routes, Navigate } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import AdminRoute from './AdminRoute'
import AppLayout from '../components/layout/AppLayout'
import Resources from '../pages/Resources'
import BookResource from '../pages/BookResource'
import MyBookings from '../pages/MyBookings'
import ManageBookings from '../pages/admin/ManageBookings'
import ResourceDetails from '../pages/ResourceDetails'
import Welcome from '../pages/Welcome'
import Login from '../pages/Login'
import Register from '../pages/Register'
import Dashboard from '../pages/Dashboard'
import AdminDashboard from '../pages/admin/AdminDashboard'
import Reports from '../pages/admin/Reports'
import ManageResources from '../pages/admin/ManageResources'
import Unauthorized from '../pages/Unauthorized'

export default function AppRoutes() {
  return <Routes>
    <Route path="/" element={<Welcome />} />
    <Route element={<ProtectedRoute guest />}>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Route>
    <Route element={<ProtectedRoute />}>
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/resources/:id/book" element={<BookResource />} />
        <Route path="/resources/:id" element={<ResourceDetails />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route element={<AdminRoute />}>
          <Route path="/admin/reports" element={<Reports />} />
          <Route path="/admin/bookings" element={<ManageBookings />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/resources" element={<ManageResources />} />
        </Route>
      </Route>
    </Route>
    <Route path="*" element={<Navigate replace to="/" />} />
  </Routes>
}
