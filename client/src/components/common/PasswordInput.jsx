import { useState } from 'react'

export default function PasswordInput({ signup }) {
  const [visible, show] = useState(false)
  return <div>
    <label htmlFor="password">Password</label>
    <div className="flex rounded-lg border border-slate-400 focus-within:ring-2 focus-within:ring-indigo-600">
      <input required id="password" name="password" className="min-w-0 flex-1 p-3"
        autoComplete={signup ? 'new-password' : 'current-password'} type={visible ? 'text' : 'password'} />
      <button type="button" aria-pressed={visible} aria-controls="password" className="px-3 font-semibold text-indigo-700" onClick={() => show(!visible)}>
        {visible ? 'Hide password' : 'Show password'}
      </button>
    </div>
    {signup && <small>At least 8 characters and at most 72 UTF-8 bytes.</small>}
  </div>
}
