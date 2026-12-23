import { useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion } from 'framer-motion'
import { ArrowLeft, Crown, Eye, EyeOff } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { signIn, signUp } from './auth'
import { img } from './shared'

const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }

function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <motion.label variants={item} className="block text-sm font-semibold text-midnight">
      {label}
      <input {...props} required className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base font-normal outline-none transition focus:border-gold focus:bg-white focus:ring-4 focus:ring-gold/20" />
    </motion.label>
  )
}

export default function AuthPage({ mode }: { mode: 'signin' | 'signup' }) {
  const { settings } = useHotel()
  const [error, setError] = useState('')
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const up = mode === 'signup'
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setBusy(true)
    try {
      const failed = up ? await signUp(v.name, v.phone, v.email, v.password) : await signIn(v.email, v.password)
      setError(failed)
      if (!failed) return location.assign('/')
    } catch {
      setError('Something went wrong in this browser. Please try again.')
    }
    setBusy(false)
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="flex min-h-screen items-center justify-center bg-midnight p-4 font-body text-slate-600">
        <motion.div initial={{ opacity: 0, scale: 0.94, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }} className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-2xl lg:min-h-[40rem] lg:grid-cols-2">
          <section className="relative hidden overflow-hidden text-white lg:block">
            <motion.img src={img('1566073771259-6a8506099945', 1200)} alt="" className="absolute inset-0 h-full w-full bg-slate-800 object-cover" animate={{ scale: [1, 1.12] }} transition={{ duration: 16, repeat: Infinity, repeatType: 'reverse' }} />
            <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/30 to-midnight/50" />
            <div className="relative flex h-full flex-col justify-between p-10">
              <a href="/" className="flex items-center gap-2 font-display text-2xl text-gold"><Crown />{settings.name}</a>
              <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5, duration: 0.8 }}>
                <p className="font-display text-4xl leading-snug">{up ? 'Your next stay starts here.' : 'Good to see you again.'}</p>
                <p className="mt-3 text-slate-300">Sign in once and your details are filled in when you book.</p>
              </motion.div>
            </div>
          </section>

          <section className="flex flex-col justify-center px-6 py-8 sm:px-12">
            <a href="/" className="mb-6 flex items-center gap-2 text-sm hover:text-gold"><ArrowLeft size={16} />Back to website</a>
            <motion.form onSubmit={submit} initial="hidden" animate="show" transition={{ staggerChildren: 0.07, delayChildren: 0.2 }} className="space-y-4">
              <motion.div variants={item}>
                <h1 className="font-display text-4xl text-midnight">{up ? 'Create account' : 'Sign in'}</h1>
                <p className="mt-1 text-sm">{up ? 'It takes less than a minute.' : 'Enter your email and password.'}</p>
              </motion.div>
              <div className="grid grid-cols-2 rounded-full bg-slate-100 p-1 text-center text-sm font-semibold">
                {([['/signin', 'Sign in', !up], ['/signup', 'Sign up', up]] as const).map(([to, label, on]) => (
                  <Link key={to} to={to} aria-current={on ? 'page' : undefined} className={`relative rounded-full py-2 ${on ? 'text-white' : 'text-slate-500'}`}>
                    {on && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-midnight" />}<span className="relative">{label}</span>
                  </Link>))}
              </div>
              {up && <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" name="name" autoComplete="name" />
                <Field label="Phone" name="phone" type="tel" pattern="[+0-9 \-]{7,16}" autoComplete="tel" />
              </div>}
              <Field label="Email" name="email" type="email" autoComplete="email" />
              <div className="relative">
                <Field label="Password" name="password" type={visible ? 'text' : 'password'} minLength={up ? 8 : undefined} placeholder={up ? '8 characters or more' : ''} autoComplete={up ? 'new-password' : 'current-password'} />
                <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} className="absolute bottom-3.5 right-4 text-slate-400 hover:text-midnight" onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              {error && <motion.p role="alert" animate={{ x: [0, -8, 8, -4, 0] }} className="rounded-xl bg-red-50 px-4 py-2 text-sm text-red-600">{error}</motion.p>}
              <motion.button variants={item} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} disabled={busy} className="w-full rounded-xl bg-gold py-3.5 font-extrabold text-midnight shadow-lg shadow-gold/30 disabled:opacity-60">{up ? 'Sign up' : 'Sign in'}</motion.button>
            </motion.form>
            <p className="mt-6 text-center"><a href="/admin" className="text-xs text-slate-400 underline hover:text-midnight">Admin Panel</a></p>
          </section>
        </motion.div>
      </main>
    </MotionConfig>
  )
}
