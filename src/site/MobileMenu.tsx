import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import {
  BedDouble,
  CalendarCheck,
  ConciergeBell,
  Crown,
  House,
  Images,
  LogIn,
  LogOut,
  MapPin,
  Phone,
  X,
} from 'lucide-react'
import { useHotel } from '../context/HotelContext'

const links = [
  ['Home', House],
  ['Rooms', BedDouble],
  ['Amenities', ConciergeBell],
  ['Gallery', Images],
  ['Contact', MapPin],
] as const

export default function MobileMenu({
  open,
  onClose,
  user,
  onSignOut,
}: {
  open: boolean
  onClose: () => void
  user?: string
  onSignOut: () => void
}) {
  const { settings } = useHotel()

  // The last section that has reached the top of the screen is the one being read
  const current = open
    ? links.reduce(
        (found, [label]) =>
          (document.getElementById(label.toLowerCase())?.getBoundingClientRect().top ?? Infinity) <
          120
            ? label
            : found,
        location.pathname === '/' ? 'Home' : '',
      )
    : ''

  // While open: Escape closes it and the page behind stays still
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', esc)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  // A popup window in the website colours. Portal: the blurred header would otherwise trap a fixed element
  const item = 'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-gold/10'
  const button = 'flex items-center justify-center gap-2 rounded-full py-2.5 font-semibold'
  return createPortal(
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex overflow-y-auto p-5 font-body text-sm font-medium text-slate-300 lg:hidden">
            <motion.div
              aria-hidden
              className="fixed inset-0 bg-midnight/70 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.18 }}
              className="relative m-auto w-full max-w-xs overflow-hidden rounded-3xl border border-gold/30 bg-midnight shadow-2xl"
            >
              <div className="flex items-center gap-2.5 border-b border-gold/20 bg-gradient-to-b from-gold/10 to-transparent py-3 pl-5 pr-3 text-gold">
                {settings.logo ? (
                  <img src={settings.logo} alt="" className="h-6 w-6 shrink-0 object-contain" />
                ) : (
                  <Crown size={20} className="shrink-0 text-gold" />
                )}
                <p className="mr-auto truncate font-display text-2xl">{settings.name}</p>
                <button
                  type="button"
                  autoFocus
                  aria-label="Close menu"
                  className="rounded-full border border-white/15 p-2 text-slate-300 hover:border-gold hover:text-gold"
                  onClick={onClose}
                >
                  <X size={18} />
                </button>
              </div>

              <div onClick={onClose}>
                <nav className="space-y-0.5 p-2">
                  {links.map(([label, Icon]) => (
                    <a
                      key={label}
                      href={`/#${label.toLowerCase()}`}
                      aria-current={label === current ? 'location' : undefined}
                      className={`${item} ${label === current ? 'bg-gold/15 text-gold' : ''}`}
                    >
                      <Icon size={17} className="text-gold" />
                      {label}
                    </a>
                  ))}
                </nav>

                <div className="space-y-2 border-t border-gold/20 p-3">
                  <div className="grid grid-cols-2 gap-2">
                    <a href="/book" className={`${button} bg-gold text-midnight`}>
                      <CalendarCheck size={16} />
                      Book a room
                    </a>
                    {user ? (
                      <button
                        type="button"
                        className={`${button} border border-white/40`}
                        onClick={onSignOut}
                      >
                        <LogOut size={16} />
                        Sign out
                      </button>
                    ) : (
                      <a href="/signin" className={`${button} border border-white/40`}>
                        <LogIn size={16} />
                        Sign in
                      </a>
                    )}
                  </div>
                  {settings.phone && (
                    <a href={`tel:${settings.phone}`} className={`${button} text-slate-400`}>
                      <Phone size={15} />
                      {settings.phone}
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>,
    document.body,
  )
}
