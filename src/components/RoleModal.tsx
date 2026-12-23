import { useEffect } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import { BellRing, Briefcase, Brush, ChevronRight, Crown, X } from 'lucide-react'
import type { Role } from '../types'

export const roles: [Role, typeof Crown][] = [['Owner', Crown], ['Manager', Briefcase], ['Receptionist', BellRing], ['Housekeeping', Brush]]

export default function RoleModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  return (
    <MotionConfig reducedMotion="user">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
        <motion.div role="dialog" aria-modal="true" aria-label="Admin Panel" initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }} onClick={e => e.stopPropagation()} className="relative w-full max-w-sm rounded-xl border border-white/10 bg-navy p-6 text-slate-300 shadow-2xl">
          <button autoFocus type="button" aria-label="Close" className="absolute right-4 top-4 hover:text-brass" onClick={onClose}><X size={20} /></button>
          <h2 className="text-xl font-bold text-white">Admin Panel</h2>
          <p className="mt-1 text-sm text-slate-400">Choose how you want to log in</p>
          <div className="mt-5 space-y-3">
            {roles.map(([role, Icon]) => (
              <a key={role} href={`/admin/login/${role.toLowerCase()}`} className="group flex items-center gap-4 rounded-lg border border-white/10 bg-white/5 p-4 font-semibold text-white transition hover:border-brass hover:bg-white/10">
                <Icon className="text-brass" size={22} strokeWidth={1.5} />
                <span className="flex-1">Login as {role}</span>
                <ChevronRight size={18} className="transition group-hover:translate-x-1 group-hover:text-brass" />
              </a>))}
          </div>
        </motion.div>
      </motion.div>
    </MotionConfig>
  )
}
