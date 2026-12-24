export default function LoadState({ loading, error, retry }) {
  if (loading) return <p role="status">Loading…</p>
  const status = error?.response?.status
  return <div className="panel" role="alert">
    <p>{({
      401: 'Session expired', 403: 'Access denied', 404: 'Data unavailable.',
      429: 'Too many requests. Try again later.'
    })[status] || 'Could not load data.'}</p>
    <button onClick={retry}>Retry</button>
  </div>
}
