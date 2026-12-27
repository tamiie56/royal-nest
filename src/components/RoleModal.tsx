import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, MotionConfig } from 'framer-motion'
import { ArrowUpRight, ClipboardList, ConciergeBell, Crown, Hotel, SprayCan, X } from 'lucide-react'
import { img } from '../site/shared'
import type { Role } from '../types'

export const roles: [Role, typeof Crown, string][] = [
  ['Owner', Hotel, 'Full access with reports, settings and data reset'],
  ['Manager', ClipboardList, 'Daily operations, reports and hotel settings'],
  ['Receptionist', ConciergeBell, 'Check-in, reservations, billing and guests'],
  ['Housekeeping', SprayCan, 'Room cleaning status and maintenance'],
]

export default function RoleModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  // Portal keeps the popup above the admin sidebar and header
  return createPortal(
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex overflow-y-auto bg-black/70 p-4 font-sans backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Admin Panel"
          initial={{ scale: 0.94, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.94, y: 20 }}
          onClick={e => e.stopPropagation()}
          className="m-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-brass/30 bg-navy text-slate-300 shadow-2xl"
        >
          <div
            className="relative flex h-44 flex-col items-center justify-center bg-cover bg-center text-center sm:h-52"
            style={{
              backgroundImage: `linear-gradient(to bottom, rgba(11,17,32,.45), rgba(16,26,51,.85)), url(${img('1566073771259-6a8506099945', 1000)})`,
            }}
          >
            <button
              autoFocus
              type="button"
              aria-label="Close"
              className="absolute right-4 top-4 rounded-full bg-black/40 p-2 text-white transition hover:rotate-90 hover:text-brass"
              onClick={onClose}
            >
              <X size={18} />
            </button>
            <Crown className="text-brass" size={34} strokeWidth={1.2} />
            <h2 className="mt-2 font-brand text-3xl text-white sm:text-4xl">Admin Panel</h2>
            <p className="mt-1 text-sm text-slate-200">Choose how you want to log in</p>
          </div>
          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
            {roles.map(([role, Icon, text], i) => (
              <motion.div
                key={role}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.07 }}
              >
                <a
                  href={`/admin/login/${role.toLowerCase()}`}
                  className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-5 transition duration-300 hover:-translate-y-1 hover:border-brass hover:bg-white/10"
                >
                  <span className="flex items-center justify-between">
                    <Icon
                      size={36}
                      strokeWidth={1.25}
                      className="text-brass transition group-hover:scale-110"
                    />
                    <ArrowUpRight
                      size={20}
                      className="text-slate-500 transition group-hover:text-brass"
                    />
                  </span>
                  <span className="mt-4 font-semibold text-white">Login as {role}</span>
                  <span className="mt-1 text-xs leading-relaxed text-slate-400">{text}</span>
                </a>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </MotionConfig>,
    document.body,
  )
}
