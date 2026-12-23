import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import RoleModal, { roles } from '../components/RoleModal'
import { useHotel } from '../context/HotelContext'

// Demo sign in: these passwords ship with the frontend. Move the check to a server before launch.
export const SESSION = 'royal-nest-admin'

export default function AdminLogin() {
  const { settings, setRole } = useHotel()
  const go = useNavigate()
  const { role: slug } = useParams()
  const [error, setError] = useState('')
  const found = roles.find(([r]) => r.toLowerCase() === slug)
  if (!found) return <div className="min-h-screen bg-navy"><RoleModal onClose={() => location.assign('/')} /></div>
  const [role, Icon] = found
  const password = `${slug}123`

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const v = new FormData(e.currentTarget)
    if (String(v.get('username')).trim().toLowerCase() !== slug || v.get('password') !== password) return setError('Username or password is incorrect.')
    localStorage.setItem(SESSION, role)
    setRole(role)
    go('/', { replace: true })
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-navy px-4 py-10">
      <form key={slug} onSubmit={submit} className="w-full max-w-sm rounded-xl bg-white p-7 text-slate-800 shadow-2xl">
        <Icon className="mx-auto text-brass" size={34} strokeWidth={1.5} />
        <p className="mt-2 text-center font-brand text-xl">{settings.name}</p>
        <h1 className="text-center text-lg font-bold">{role} login</h1>
        <label className="mt-5 block text-sm font-semibold">Username<input name="username" defaultValue={slug} required autoComplete="username" className="input mt-1" /></label>
        <label className="mt-4 block text-sm font-semibold">Password<input name="password" type="password" defaultValue={password} required autoComplete="current-password" className="input mt-1" /></label>
        {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
        <button className="btn mt-5 w-full !py-3">Log in</button>
        <p className="mt-4 text-center text-xs text-slate-500">Demo: <b>{slug}</b> / <b>{password}</b></p>
      </form>
      <a href="/signin" className="mt-6 text-xs text-slate-300 underline hover:text-brass">Back to sign in</a>
    </main>
  )
}
