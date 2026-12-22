import { Link } from 'react-router-dom'
import AuthLayout from '../components/layout/AuthLayout'

export default function Unauthorized() {
  return <AuthLayout title="Access denied">
    <p>This page requires an administrator account.</p>
    <Link className="text-indigo-700 underline" to="/dashboard">Return to dashboard</Link>
  </AuthLayout>
}
