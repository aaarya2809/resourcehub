import { Link, useLocation, useParams } from 'react-router-dom'
import { useResources } from '../hooks/useResources'
import ResourceCard from '../components/resources/ResourceCard'

export default function ResourceDetails() {
  const { id } = useParams()
  const { search } = useLocation()
  return <>
    <Link className="text-indigo-700 underline" to={'/resources'+search}>Back to resources</Link>
    {/^[a-f0-9]{24}$/i.test(id) ? <Details id={id} /> : <h1>Resource not found</h1>}
  </>
}

function Details({ id }) {
  const { data, error, retry, loading } = useResources(null, id)
  if (loading) return <p role="status">Loading…</p>
  if (error && error.response?.status !== 404) return <p role="alert">Could not load details. <button onClick={retry}>Retry</button></p>
  return data?.isActive ? <ResourceCard detail item={data} /> : <h1>Resource not found</h1>
}
