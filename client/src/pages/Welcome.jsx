import { createElement, useEffect, useState } from 'react'
import { Blocks, DoorOpen, Microscope, Monitor, RefreshCw } from 'lucide-react'
import api from '../services/api'

const categories = [
  ['Meeting rooms', DoorOpen, 'bg-indigo-100 text-indigo-700'],
  ['Lab equipment', Microscope, 'bg-teal-100 text-teal-800'],
  ['Workspaces', Monitor, 'bg-amber-100 text-amber-800']
]

export default function Welcome() {
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState('Checking API…')
  const checking = status === 'Checking API…'

  useEffect(() => {
    const controller = new AbortController()
    api.get('/health', { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) setStatus(data?.data?.status === 'ok' ? 'API online' : 'Unexpected API response')
    }).catch(() => {
      if (!controller.signal.aborted) setStatus('API unreachable')
    })
    return () => controller.abort()
  }, [attempt])

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center gap-10 px-6 py-14">
      <div className="flex items-center gap-3 text-xl font-bold">
        <Blocks className="size-11 rounded-xl bg-indigo-600 p-2 text-white" /> ResourceHub
      </div>
      <section>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
          Welcome to <span className="text-indigo-700">ResourceHub</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-slate-600">
          Find shared spaces and equipment, check availability and manage your bookings.
        </p>
      </section>
      <nav className="flex flex-wrap items-center gap-5 font-semibold text-indigo-700">
        <a className="rounded-xl bg-indigo-700 px-5 py-3 text-white hover:bg-indigo-800" href="/login">Sign in</a><a href="/register">Create account</a>
      </nav>
      <ul className="grid gap-4 sm:grid-cols-3">
        {categories.map(([name, Icon, color]) => (
          <li key={name} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 font-semibold shadow-sm">
            {createElement(Icon, { className: 'size-11 shrink-0 rounded-xl p-2.5 ' + color })}{name}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-300 pt-5 text-sm">
        <span role="status" className="flex items-center gap-2">
          <span className={'size-2.5 rounded-full ' + (checking ? 'bg-slate-400' : status === 'API online' ? 'bg-emerald-600' : 'bg-amber-600')} />
          {status}
        </span>
        <button disabled={checking} onClick={() => {
          setStatus('Checking API…')
          setAttempt(value => value + 1)
        }} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-60">
          <RefreshCw size={16} /> Check again
        </button>
      </div>
    </main>
  )
}
