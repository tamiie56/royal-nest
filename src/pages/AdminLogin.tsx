import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { motion, MotionConfig } from 'framer-motion'
import { img, Navbar, videos } from '../site/shared'
import RoleModal, { roles } from '../components/RoleModal'
import { useHotel } from '../context/HotelContext'

// Demo sign in: these passwords ship with the frontend. Move the check to a server before launch.
export const SESSION = 'royal-nest-admin'

export default function AdminLogin() {
  const { settings, setRole, staff, passwords } = useHotel()
  const go = useNavigate()
  const { role: slug } = useParams()
  const [error, setError] = useState('')
  const [visible, setVisible] = useState(false)
  const found = roles.find(([r]) => r.toLowerCase() === slug)
  if (!found)
    return (
      <div className="min-h-screen bg-navy">
        <RoleModal onClose={() => location.assign('/')} />
      </div>
    )
  const [role, Icon, about] = found
  const changed = passwords[role]
  const password = changed ?? `RoyalNest-${slug}-7Qx42`

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const v = new FormData(e.currentTarget)
    const name = String(v.get('username')).trim().toLowerCase()
    const member = staff.some(
      s => s.role === role && s.username === name && s.password === v.get('password'),
    )
    if (!member && (name !== slug || v.get('password') !== password))
      return setError('Username or password is incorrect.')
    localStorage.setItem(SESSION, role)
    setRole(role)
    go('/', { replace: true })
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="site relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-midnight px-4 pb-10 pt-24 font-body">
        <video
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          poster={img('1566073771259-6a8506099945', 1800)}
        >
          {videos.map(src => (
            <source key={src} src={src} type="video/mp4" />
          ))}
        </video>
        <div aria-hidden className="absolute inset-0 bg-midnight/75" />
        <Navbar hero />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 shadow-2xl md:grid-cols-2"
        >
          <div
            className="hidden flex-col justify-end bg-cover bg-center p-9 text-white md:flex"
            style={{
              backgroundImage: `linear-gradient(to bottom, rgba(11,17,32,.15), rgba(11,17,32,.92)), url(${img('1542314831-068cd1dbfeeb', 900)})`,
            }}
          >
            <Icon size={52} strokeWidth={1.1} className="text-gold" />
            <p className="mt-5 font-display text-4xl">{role} desk</p>
            <p className="mt-2 text-sm text-slate-300">{about}</p>
          </div>
          <form key={slug} onSubmit={submit} className="bg-white p-7 text-slate-800 sm:p-10">
            <p className="text-sm font-semibold text-brass">{settings.name} Admin Panel</p>
            <h1 className="mt-1 font-display text-3xl text-midnight">{role} login</h1>
            <label className="mt-6 block text-sm font-semibold">
              Username
              <input
                name="username"
                defaultValue={slug}
                required
                autoComplete="username"
                className="input mt-1"
              />
            </label>
            <label htmlFor="password" className="mt-4 block text-sm font-semibold">
              Password
            </label>
            <div className="relative mt-1">
              <input
                id="password"
                name="password"
                type={visible ? 'text' : 'password'}
                defaultValue={changed ? '' : password}
                required
                autoComplete="current-password"
                className="input !pr-10"
              />
              <button
                type="button"
                aria-label={visible ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-navy"
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {error}
              </p>
            )}
            <button className="btn mt-5 w-full !py-3">Log in</button>
            {!changed && (
              <p className="mt-4 text-center text-xs text-slate-500">
                Demo: <b>{slug}</b> / <b>{password}</b>
              </p>
            )}
            <a href="/signin" className="mt-4 block text-center text-xs underline hover:text-brass">
              Back to sign in
            </a>
          </form>
        </motion.div>
      </main>
    </MotionConfig>
  )
}
