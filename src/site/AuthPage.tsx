import { useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion } from 'framer-motion'
import { ArrowLeft, Crown, Eye, EyeOff } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { signIn, signUp } from './auth'
import { img } from './shared'

const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }
const ease = [0.76, 0, 0.24, 1] as const

// Underlined field with a floating label
function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <motion.label variants={item} className="group relative block pt-4">
      <input {...props} required placeholder=" " className="peer block w-full border-b border-white/20 bg-transparent py-2 pr-9 text-base text-white outline-none [color-scheme:dark] autofill:[-webkit-text-fill-color:#fff] autofill:[transition:background-color_99999s]" />
      <span className="pointer-events-none absolute left-0 top-0 text-xs text-gold transition-all peer-placeholder-shown:top-6 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-0 peer-focus:text-xs peer-focus:text-gold">{label}</span>
      <span aria-hidden className="absolute bottom-0 left-0 h-px w-full origin-center scale-x-0 bg-gold transition-transform duration-500 peer-focus:scale-x-100" />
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
      <main className="relative grid min-h-screen overflow-hidden bg-midnight font-body text-slate-400 lg:grid-cols-2">
        <motion.div aria-hidden className="absolute -right-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-gold/10 blur-3xl" animate={{ x: [0, -90, 0], y: [0, 80, 0] }} transition={{ duration: 14, repeat: Infinity }} />
        <a href="/" className="absolute left-6 top-6 z-10 flex items-center gap-2 text-sm hover:text-gold"><ArrowLeft size={16} />Back to website</a>

        <section className="hidden items-center justify-center px-10 py-16 lg:flex">
          <div className="relative h-[80vh] max-h-[42rem] min-h-[30rem] w-full max-w-md">
            <motion.div aria-hidden className="absolute -inset-4 rounded-t-full border border-gold/50" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.8, duration: 1 }} />
            <motion.div className="relative h-full overflow-hidden rounded-t-full bg-gradient-to-b from-slate-700 to-slate-900" initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} transition={{ duration: 1.3, ease }}>
              <motion.img src={img(up ? '1618773928121-c32242e63f39' : '1566073771259-6a8506099945', 1000)} alt="" className="h-full w-full object-cover" initial={{ scale: 1.3 }} animate={{ scale: 1 }} transition={{ duration: 6, ease: 'easeOut' }} />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight via-transparent to-transparent" />
            </motion.div>
            <p className="absolute inset-x-0 bottom-6 text-center font-display text-4xl italic text-white">
              <span className="block overflow-hidden pb-2"><motion.span className="block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: 1, duration: 0.9, ease }}>{up ? 'Your story begins' : 'Welcome home'}</motion.span></span>
            </p>
          </div>
        </section>

        <section className="relative flex flex-col items-center justify-center px-6 py-16">
          <motion.form onSubmit={submit} initial="hidden" animate="show" transition={{ staggerChildren: 0.09, delayChildren: 0.3 }} className="w-full max-w-sm space-y-5">
            <motion.div variants={item} className="text-center">
              <Crown className="mx-auto text-gold" size={36} strokeWidth={1} />
              <p className="mt-2 font-display text-lg text-gold">{settings.name}</p>
              <h1 className="mt-4 font-display text-5xl text-white">{up ? 'Join us' : 'Sign in'}</h1>
              <span aria-hidden className="mx-auto mt-4 flex items-center justify-center gap-3 text-gold"><i className="h-px w-12 bg-gold/60" />✦<i className="h-px w-12 bg-gold/60" /></span>
            </motion.div>
            <div className="flex justify-center gap-10 text-sm font-semibold">
              {([['/signin', 'Sign in', !up], ['/signup', 'Sign up', up]] as const).map(([to, label, on]) => (
                <Link key={to} to={to} aria-current={on ? 'page' : undefined} className={`relative pb-2 ${on ? 'text-white' : 'hover:text-gold'}`}>
                  {label}{on && <motion.span layoutId="auth-tab" className="absolute inset-x-0 bottom-0 h-0.5 bg-gold" />}
                </Link>))}
            </div>
            {up && <>
              <Field label="Full name" name="name" autoComplete="name" />
              <Field label="Phone" name="phone" type="tel" pattern="[+0-9 \-]{7,16}" autoComplete="tel" />
            </>}
            <Field label="Email" name="email" type="email" autoComplete="email" />
            <div className="relative">
              <Field label={up ? 'Password (8 or more)' : 'Password'} name="password" type={visible ? 'text' : 'password'} minLength={up ? 8 : undefined} autoComplete={up ? 'new-password' : 'current-password'} />
              <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} className="absolute bottom-2.5 right-0 hover:text-gold" onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            {error && <motion.p role="alert" animate={{ x: [0, -8, 8, -4, 0] }} className="text-center text-sm text-red-400">{error}</motion.p>}
            <motion.button variants={item} whileTap={{ scale: 0.98 }} disabled={busy} className="group relative w-full overflow-hidden border border-gold py-3.5 font-semibold text-gold transition-colors duration-500 hover:text-midnight focus-visible:text-midnight disabled:opacity-60">
              <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100 group-focus-visible:scale-x-100" />
              <span className="relative">{up ? 'Create account' : 'Sign in'}</span>
            </motion.button>
          </motion.form>
          <a href="/admin" className="mt-8 text-xs underline hover:text-gold">Admin Panel</a>
        </section>
      </main>
    </MotionConfig>
  )
}
