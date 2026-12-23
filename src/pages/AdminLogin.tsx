import { Link } from 'react-router-dom'
import { motion, MotionConfig } from 'framer-motion'
import { BellRing, Brush, Briefcase, ChevronRight, Crown } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import type { Role } from '../types'

// Demo role picker: no password check. Add server-side sign in before launch.
const roles: [Role, typeof Crown, string][] = [
  ['Owner', Crown, 'Full access, including reports, settings and data reset'],
  ['Manager', Briefcase, 'Daily operations, reports and hotel settings'],
  ['Receptionist', BellRing, 'Check-in, reservations, billing and guests'],
  ['Housekeeping', Brush, 'Room cleaning status and maintenance'],
]

export default function AdminLogin() {
  const { settings, setRole } = useHotel()
  return (
    <MotionConfig reducedMotion="user">
      <main className="flex min-h-screen flex-col items-center justify-center bg-navy px-4 py-10 text-slate-300">
        <Crown className="text-brass" size={36} strokeWidth={1} />
        <p className="mt-2 font-brand text-2xl text-brass">{settings.name}</p>
        <h1 className="mt-4 text-2xl font-bold text-white">Admin Panel</h1>
        <p className="mt-1 text-sm text-slate-400">Choose how you want to log in</p>
        <div className="mt-8 grid w-full max-w-2xl gap-4 sm:grid-cols-2">
          {roles.map(([role, Icon, text], i) => (
            <motion.div key={role} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Link to="/" onClick={() => setRole(role)} className="group flex h-full items-center gap-4 rounded-lg border border-white/10 bg-white/5 p-5 transition hover:border-brass hover:bg-white/10">
                <Icon className="shrink-0 text-brass" size={26} strokeWidth={1.5} />
                <span className="flex-1">
                  <span className="block font-semibold text-white">Login as {role}</span>
                  <span className="mt-1 block text-xs text-slate-400">{text}</span>
                </span>
                <ChevronRight className="shrink-0 transition group-hover:translate-x-1 group-hover:text-brass" size={18} />
              </Link>
            </motion.div>))}
        </div>
        <a href="/" className="mt-8 text-xs underline hover:text-brass">Back to website</a>
      </main>
    </MotionConfig>
  )
}
