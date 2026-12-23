import { useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion } from 'framer-motion'
import { ArrowRight, Eye, EyeOff, Lock, Mail, Phone, User, type LucideIcon } from 'lucide-react'
import { signIn, signUp } from './auth'
import Shell, { img } from './shared'

const ease = [0.76, 0, 0.24, 1] as const
const item = { hidden: { opacity: 0, x: 40 }, show: { opacity: 1, x: 0 } }

function Field({ icon: Icon, label, children, ...props }: InputHTMLAttributes<HTMLInputElement> & { icon: LucideIcon; label: string; children?: React.ReactNode }) {
  return (
    <motion.label variants={item} className="group relative block">
      <span className="text-xs text-slate-400 group-focus-within:text-gold">{label}</span>
      <span className="flex items-center gap-3 border-b border-white/20 py-2">
        <Icon size={18} className="text-slate-500 transition group-focus-within:scale-125 group-focus-within:text-gold" />
        <input {...props} required className="w-full bg-transparent text-white outline-none" />
        {children}
      </span>
      <span className="absolute bottom-0 left-0 h-0.5 w-full origin-left scale-x-0 bg-gold transition-transform duration-500 group-focus-within:scale-x-100" />
    </motion.label>
  )
}

export default function AuthPage({ mode }: { mode: 'signin' | 'signup' }) {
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
      <Shell hero>
        <main className="grid min-h-screen bg-midnight text-white lg:grid-cols-2">
          <motion.section initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }} transition={{ duration: 1.2, ease }} className="relative hidden overflow-hidden lg:block">
            <motion.img src={img('1542314831-068cd1dbfeeb', 1400)} alt="" className="absolute inset-0 h-full w-full object-cover" animate={{ scale: [1, 1.15] }} transition={{ duration: 18, repeat: Infinity, repeatType: 'reverse' }} />
            <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/40 to-midnight/60" />
            <h2 className="absolute bottom-16 left-12 font-display text-7xl leading-tight">
              {(up ? ['Begin your', 'royal stay.'] : ['Welcome', 'back home.']).map((line, i) => (
                <span key={line} className="block overflow-hidden pb-2"><motion.span className={`block ${i ? 'italic text-gold' : ''}`} initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: 0.6 + i * 0.2, duration: 0.9, ease }}>{line}</motion.span></span>))}
            </h2>
          </motion.section>

          <section className="relative flex items-center justify-center overflow-hidden px-4 py-28">
            {[0, 1].map(i => <motion.div key={i} aria-hidden className={`absolute h-72 w-72 rounded-full bg-gold/20 blur-3xl ${i ? '-bottom-10 -left-10' : '-right-10 top-10'}`} animate={{ x: [0, i ? 80 : -80, 0], y: [0, i ? -60 : 60, 0] }} transition={{ duration: 11, repeat: Infinity }} />)}
            <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="relative w-full max-w-md rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
              <div className="grid grid-cols-2 rounded-full bg-white/5 p-1 text-center text-sm font-semibold">
                {([['/signin', 'Sign in', !up], ['/signup', 'Sign up', up]] as const).map(([to, label, on]) => (
                  <Link key={to} to={to} aria-current={on ? 'page' : undefined} className={`relative rounded-full py-2 ${on ? 'text-midnight' : 'text-slate-300'}`}>
                    {on && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-gold" />}<span className="relative">{label}</span>
                  </Link>))}
              </div>
              <motion.form onSubmit={submit} initial="hidden" animate="show" transition={{ staggerChildren: 0.1, delayChildren: 0.2 }} className="mt-8 space-y-5">
                <motion.h1 variants={item} className="font-display text-4xl">{up ? 'Create account' : 'Sign in'}</motion.h1>
                {up && <>
                  <Field icon={User} label="Full name" name="name" autoComplete="name" />
                  <Field icon={Phone} label="Phone" name="phone" type="tel" pattern="[+0-9 \-]{7,16}" autoComplete="tel" />
                </>}
                <Field icon={Mail} label="Email" name="email" type="email" autoComplete="email" />
                <Field icon={Lock} label={up ? 'Password (8 characters or more)' : 'Password'} name="password" type={visible ? 'text' : 'password'} minLength={up ? 8 : undefined} autoComplete={up ? 'new-password' : 'current-password'}>
                  <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} className="text-slate-400 hover:text-gold" onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                </Field>
                {error && <motion.p role="alert" animate={{ x: [0, -10, 10, -6, 6, 0] }} className="text-sm text-red-400">{error}</motion.p>}
                <motion.button variants={item} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} disabled={busy} className="group flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3 font-extrabold text-midnight disabled:opacity-60">
                  {up ? 'Sign up' : 'Sign in'} <ArrowRight size={18} className="transition group-hover:translate-x-2" />
                </motion.button>
              </motion.form>
              <p className="mt-6 text-center"><a href="/admin" className="text-xs text-slate-500 underline hover:text-gold">Admin Panel</a></p>
            </motion.div>
          </section>
        </main>
      </Shell>
    </MotionConfig>
  )
}
