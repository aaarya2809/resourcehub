import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { register } from '../services/authService'
import PasswordInput from './common/PasswordInput'
import AuthLayout from './layout/AuthLayout'

export default function AuthForm({ signup = false }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, report] = useState('')
  const [busy, wait] = useState(false)
  const title = signup ? 'Create account' : 'Sign in'
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const body = Object.fromEntries(new FormData(event.currentTarget))
    if (signup && !body.name.trim()) return report('Enter your name.')
    if (!event.currentTarget.elements.email.validity.valid) return report('Enter a valid email.')
    if ([...body.password].length < 8 || new TextEncoder().encode(body.password).length > 72) {
      return report('Use at least 8 characters and at most 72 UTF-8 bytes.')
    }
    report('')
    wait(true)
    try {
      if (signup) {
        await register(body)
        toast.success('Account created. Sign in to continue.')
        navigate('/login', { replace: true })
      } else {
        await login(body)
        toast.success('Signed in')
      }
    } catch (err) {
      report(({
        400: 'Check the details you entered.',
        401: 'Incorrect email or password.',
        403: 'Access denied.',
        409: 'This email is already registered.',
        429: 'Too many attempts. Try again later.'
      })[err.response?.status] || (err.response ? 'Service unavailable. Try again later.' : 'Unable to connect. Try again.'))
    } finally {
      wait(false)
    }
  }
  return <AuthLayout title={title}>
    <form noValidate onSubmit={submit} aria-busy={busy}>
      <fieldset disabled={busy} className="space-y-4 [&_label]:block [&_label]:font-medium">
        {signup && <label>Name<input className="block w-full rounded-lg border p-3" required name="name" maxLength={80} autoComplete="name" /></label>}
        <label>Email<input className="block w-full rounded-lg border p-3" required name="email" type="email" autoComplete="email" /></label>
        <PasswordInput signup={signup} />
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button className="w-full rounded-xl bg-indigo-700 p-3 font-semibold text-white disabled:opacity-60">{busy ? 'Please wait…' : title}</button>
      </fieldset>
    </form>
    <Link className="block text-indigo-700 underline" to={signup ? '/login' : '/register'}>
      {signup ? 'Sign in' : 'Create account'}
    </Link>
  </AuthLayout>
}
