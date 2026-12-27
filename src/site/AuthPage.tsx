import { useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion'
import { Crown, Eye, EyeOff } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { signIn, signUp } from './auth'
import RoleModal from '../components/RoleModal'
import { img, Navbar, videos } from './shared'

const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }

// Underlined field with a floating label
function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <motion.label variants={item} className="group relative block pt-4">
      <input
        {...props}
        required
        placeholder=" "
        className="peer block w-full border-b border-white/20 bg-transparent py-2 pr-9 text-base text-white outline-none [color-scheme:dark] autofill:[-webkit-text-fill-color:#fff] autofill:[transition:background-color_99999s]"
      />
      <span className="pointer-events-none absolute left-0 top-0 text-xs text-gold transition-all peer-placeholder-shown:top-6 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-0 peer-focus:text-xs peer-focus:text-gold peer-autofill:top-0 peer-autofill:text-xs">
        {label}
      </span>
      <span
        aria-hidden
        className="absolute bottom-0 left-0 h-px w-full origin-center scale-x-0 bg-gold transition-transform duration-500 peer-focus:scale-x-100"
      />
    </motion.label>
  )
}

export default function AuthPage({ mode }: { mode: 'signin' | 'signup' }) {
  const { settings } = useHotel()
  const [error, setError] = useState('')
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [admin, setAdmin] = useState(false)
  const up = mode === 'signup'
  const reduced = useReducedMotion()
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setBusy(true)
    try {
      const failed = up
        ? await signUp(v.name, v.phone, v.email, v.password)
        : await signIn(v.email, v.password)
      setError(failed)
      if (!failed) return location.assign('/')
    } catch {
      setError('Something went wrong in this browser. Please try again.')
    }
    setBusy(false)
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-midnight px-6 pb-10 pt-24 font-body text-slate-300">
        <video
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay={!reduced}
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
        <motion.form
          onSubmit={submit}
          initial="hidden"
          animate="show"
          transition={{ staggerChildren: 0.09, delayChildren: 0.3 }}
          className="relative w-full max-w-sm space-y-5"
        >
          <motion.div variants={item} className="text-center">
            <a href="/" className="inline-block text-gold">
              <Crown className="mx-auto" size={36} strokeWidth={1} />
              <span className="mt-2 block font-display text-lg">{settings.name}</span>
            </a>
            <motion.h1
              key={mode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 font-display text-5xl text-white"
            >
              {up ? 'Join us' : 'Sign in'}
            </motion.h1>
            <span
              aria-hidden
              className="mx-auto mt-4 flex items-center justify-center gap-3 text-gold"
            >
              <i className="h-px w-12 bg-gold/60" />✦<i className="h-px w-12 bg-gold/60" />
            </span>
          </motion.div>
          <div className="flex justify-center gap-10 text-sm font-semibold">
            {(
              [
                ['/signin', 'Sign in', !up],
                ['/signup', 'Sign up', up],
              ] as const
            ).map(([to, label, on]) => (
              <Link
                key={to}
                to={to}
                replace
                onClick={() => {
                  setError('')
                  setVisible(false)
                }}
                aria-current={on ? 'page' : undefined}
                className={`relative pb-2 ${on ? 'text-white' : 'hover:text-gold'}`}
              >
                {label}
                {on && (
                  <motion.span
                    layoutId="auth-tab"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-gold"
                  />
                )}
              </Link>
            ))}
          </div>
          {/* !mt-0 + inner padding keeps the spacing inside the animated height, so nothing jumps */}
          <AnimatePresence initial={false}>
            {up && (
              <motion.div
                key="extra"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
                className="!mt-0 overflow-hidden"
              >
                <motion.div initial="hidden" animate="show" className="space-y-5 pt-5">
                  <Field label="Full name" name="name" autoComplete="name" />
                  <Field
                    label="Phone"
                    name="phone"
                    type="tel"
                    pattern="[+0-9 \-]{7,16}"
                    autoComplete="tel"
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <div className="relative">
            <Field
              label={up ? 'Password (8 or more)' : 'Password'}
              name="password"
              type={visible ? 'text' : 'password'}
              minLength={up ? 8 : undefined}
              autoComplete={up ? 'new-password' : 'current-password'}
            />
            <button
              type="button"
              aria-label={visible ? 'Hide password' : 'Show password'}
              className="absolute bottom-2.5 right-0 hover:text-gold"
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {error && (
            <motion.p
              role="alert"
              animate={{ x: [0, -8, 8, -4, 0] }}
              className="text-center text-sm text-red-400"
            >
              {error}
            </motion.p>
          )}
          <motion.button
            variants={item}
            whileTap={{ scale: 0.98 }}
            disabled={busy}
            className="group relative w-full overflow-hidden border border-gold py-3.5 font-semibold text-gold transition-colors duration-500 hover:text-midnight focus-visible:text-midnight disabled:opacity-60"
          >
            <span
              aria-hidden
              className="absolute inset-0 origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100 group-focus-visible:scale-x-100"
            />
            <span className="relative">{up ? 'Create account' : 'Sign in'}</span>
          </motion.button>
        </motion.form>
        <button
          type="button"
          onClick={() => setAdmin(true)}
          className="relative mt-8 text-xs underline hover:text-gold"
        >
          Admin Panel
        </button>
        <AnimatePresence>{admin && <RoleModal onClose={() => setAdmin(false)} />}</AnimatePresence>
      </main>
    </MotionConfig>
  )
}
