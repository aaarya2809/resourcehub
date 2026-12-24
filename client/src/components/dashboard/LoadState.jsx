export default function LoadState({ loading, error, retry }) {
  if (loading) return <p role="status">Loading…</p>
  const status = error?.response?.status
  return <div className="panel" role="alert">
    <p>{status === 401 ? 'Session expired' : status === 403 ? 'Access denied' : 'Could not load data.'}</p>
    <button onClick={retry}>Retry</button>
  </div>
}
