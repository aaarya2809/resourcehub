import { Link } from 'react-router-dom'

export default function AuthLayout({ title, children }) {
  return <main className="grid min-h-screen place-items-center bg-indigo-50 p-4">
    <section className="min-w-0 w-full max-w-md border border-indigo-100 space-y-6 rounded-3xl bg-white p-6 shadow-lg sm:p-10">
      <Link to="/" className="font-bold text-indigo-700">ResourceHub</Link>
      <h1 className="break-words text-3xl font-semibold">{title}</h1>
      {children}
    </section>
  </main>
}
