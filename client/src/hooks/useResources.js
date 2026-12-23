import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getResource, listResources } from '../services/resourceService'

export function useCatalogue(admin = false) {
  const [url, setUrl] = useSearchParams()
  const filters = {}
  for (const name of ['search','category','location','minCapacity']) {
    if (url.get(name)) filters[name] = url.get(name)
  }
  filters.status = admin ? url.get('status') || 'all' : 'active'
  const page = Number(url.get('page')) || 1
  const params = { page, status: filters.status }
  for (const [key, value] of Object.entries(filters)) {
    if (value.trim()) params[key] = value.trim()
  }
  const result = useResources(params)
  function apply(event) {
    event.preventDefault()
    const next = new URLSearchParams()
    for (const [name, value] of new FormData(event.currentTarget)) {
      if (value.trim()) next.set(name, value.trim())
    }
    setUrl(next, { replace: true })
  }
  function change(name, value) {
    const next = new URLSearchParams(url)
    next.set(name, value)
    setUrl(next, { replace: true })
  }
  return { ...result, filters, apply, change, search: url.toString(), clear: () => setUrl({}, { replace: true }) }
}

export function useResources(params, id) {
  const [result, setResult] = useState({})
  const [attempt, setAttempt] = useState(0)
  const key = JSON.stringify({ params, id, attempt })
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const { params, id } = JSON.parse(key)
    const request = id ? getResource(id, signal) : listResources(params, signal)
    request.then(data => {
      if (!signal.aborted) setResult({ key, data })
    }).catch(error => {
      if (!signal.aborted) setResult({ key, error })
    })
    return () => controller.abort()
  }, [key])
  return {
    ...(result.key === key ? { data: result.data, error: result.error } : { loading: true }),
    retry: () => setAttempt(n => n + 1)
  }
}
