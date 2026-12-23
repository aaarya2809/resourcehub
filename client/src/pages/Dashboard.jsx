import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useResources } from '../hooks/useResources'

function Total({ status }) {
  const { data, loading, retry, error } = useResources({ status, limit: 1 })
  return <div className="panel">
    <p>{status === 'active' ? 'Active resources' : 'Inactive resources'}</p>
    {loading ? 'Loading…' : error ? <button onClick={retry}>Retry</button> :
      <strong className="text-4xl text-indigo-700">{data.total}</strong>}
  </div>
}

export default function Dashboard({ admin = false }) {
  const { user } = useAuth()
  return <>
    <h1>{admin ? 'Admin dashboard' : 'Dashboard'}</h1>
    <p>Welcome, {user.name}.</p>
    <div className="grid sm:grid-cols-2 gap-4">
      <Total status="active" />
      {user.role === 'admin' && <Total status="inactive" />}
    </div>
    <Link className="primary inline-block" to="/resources">Browse resources</Link>
    <p className="text-slate-600">Booking and reporting are planned for a future release.</p>
  </>
}
