import { useEffect, useState } from 'react'
import { getResource } from '../services/resourceService'
import { getBooking, listBookings } from '../services/bookingService'

export function useBookings(query,revision) {
  const [result,setResult] = useState({})
  const key = JSON.stringify([query,revision])
  useEffect(() => {
    const controller = new AbortController()
    const {signal} = controller
    const [arg] = JSON.parse(key)
    const read = typeof arg === 'string' ? getBooking : listBookings
    read(arg,signal).then(data => {
      if (signal.aborted) return
      setResult({key,data})
      if (!data.items) return
      const ids = [...new Set(data.items.map(row => row.resource))]
      async function worker() {
        while (ids.length && !signal.aborted) {
          const id = ids.shift()
          const resource = await getResource(id,signal).catch(() => null)
          if (resource && !signal.aborted) setResult(prev => prev.key !== key ? prev :
            {...prev,names:{...prev.names,[id]:resource.name+' · '+resource.location}})
        }
      }
      for (let i=0;i<4;i++) worker()
    }).catch(error => {
      if (!signal.aborted) setResult({key,error})
    })
    return () => controller.abort()
  },[key])
  return result.key === key ? result : {}
}

export function useClock(rows) {
  const [now,setNow] = useState(Date.now)
  useEffect(() => {
    let timer
    function tick() {
      clearTimeout(timer)
      const time = Date.now()
      setNow(time)
      const next = rows.flatMap(row => [Date.parse(row.startAt),Date.parse(row.endAt)])
        .filter(t => t > time)
      if (next.length) timer = setTimeout(tick,Math.min(2147483647,Math.min(...next)-time))
    }
    tick()
    document.addEventListener('visibilitychange',tick)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange',tick)
    }
  },[rows])
  return now
}
