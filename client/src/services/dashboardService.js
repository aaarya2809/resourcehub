import api from './api'

export async function exportReport(params, signal) {
  const { data } = await api.get('/dashboard/reports.csv', { params, signal, responseType: 'blob' })
  if (signal.aborted) return
  const link = document.createElement('a')
  link.href = URL.createObjectURL(data)
  link.download = `resourcehub-bookings-${params.from}-to-${params.to}.csv`
  try { link.click() } finally { setTimeout(() => URL.revokeObjectURL(link.href), 0) }
}

export async function loadDashboard(path, params, signal) {
  const response = await api.get('/dashboard/'+path, { params, signal })
  return response.data.data
}
