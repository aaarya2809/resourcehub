import { useEffect, useState } from 'react'
import { AuthContext } from '../hooks/useAuth'
import { restore, signIn, signOut } from '../services/authService'
import api from '../services/api'

export default function AuthProvider({ children }) {
  const [session, set] = useState({ pending: true })
  const [attempt, repeat] = useState(0)
  useEffect(() => {
    let active = true
    const id = api.interceptors.response.use(undefined, error => {
      if (active && error.config?.url !== '/auth/login' && error.response?.status === 401) set({})
      return Promise.reject(error)
    })
    restore().then(user => {
      if (active) set({ user })
    }).catch(error => {
      if (active) set({ error: error.response?.status !== 401 })
    })
    return () => {
      active = false
      api.interceptors.response.eject(id)
    }
  }, [attempt])
  function retry() {
    set({ pending: true })
    repeat(n => n + 1)
  }
  async function login(body) {
    set({ user: await signIn(body) })
  }
  async function logout() {
    await signOut()
    set({})
  }
  return <AuthContext.Provider value={{ ...session, retry, login, logout }}>{children}</AuthContext.Provider>
}
