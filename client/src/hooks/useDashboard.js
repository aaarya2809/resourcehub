import { useState, useEffect } from 'react'
import { useAuth } from './useAuth'
import { loadDashboard } from '../services/dashboardService'

export function useDashboard(path, params) {
  const { user } = useAuth()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({})
  const key = JSON.stringify({ path, params, attempt, id: user._id ?? user.id, role: user.role })
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const { path, params } = JSON.parse(key)
    loadDashboard(path, params, signal).then(data => {
      if (!signal.aborted) setResult({ key, data })
    }).catch(error => {
      if (!signal.aborted) setResult({ key, error })
    })
    return () => controller.abort()
  }, [key])
  return { ...(key === result.key ? result : { loading: true }), retry: () => setAttempt(n => n+1) }
}
