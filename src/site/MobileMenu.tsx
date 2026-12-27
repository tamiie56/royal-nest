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
  Menu,
  Phone,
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

  // Same look as the admin panel drawer. Portal: the blurred header would otherwise trap it
  const item = 'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 hover:bg-[#f4f4f4]'
  return createPortal(
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 font-['Inter',system-ui,sans-serif] text-[0.8125rem] font-medium text-[#4a4a4a] lg:hidden">
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-black/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.2 }}
              className="relative flex h-full w-60 flex-col border-r border-[#d4d4d4] bg-white"
            >
              <div className="flex h-14 shrink-0 items-center gap-1 border-b border-[#d4d4d4] px-2">
                <button
                  type="button"
                  autoFocus
                  aria-label="Close menu"
                  className="rounded-lg p-1.5 text-[#303030] hover:bg-[#f1f1f1]"
                  onClick={onClose}
                >
                  <Menu size={22} />
                </button>
                <a href="/" className="flex min-w-0 items-center gap-2.5 px-2 text-[#303030]">
                  {settings.logo ? (
                    <img src={settings.logo} alt="" className="h-6 w-6 shrink-0 object-contain" />
                  ) : (
                    <Crown size={20} className="shrink-0 text-brass" />
                  )}
                  <span className="truncate text-sm font-semibold">{settings.name}</span>
                </a>
              </div>

              <div className="flex flex-1 flex-col overflow-y-auto p-3" onClick={onClose}>
                <nav className="space-y-0.5">
                  {links.map(([label, Icon]) => (
                    <a
                      key={label}
                      href={`/#${label.toLowerCase()}`}
                      aria-current={label === current ? 'location' : undefined}
                      className={`${item} ${label === current ? 'bg-[#ebebeb] font-semibold text-[#1a1a1a]' : ''}`}
                    >
                      <Icon size={17} className="shrink-0" />
                      {label}
                    </a>
                  ))}
                </nav>

                <div className="mt-auto space-y-0.5 pt-6">
                  <a href="/book" className={item}>
                    <CalendarCheck size={17} className="shrink-0" />
                    Book a room
                  </a>
                  {settings.phone && (
                    <a href={`tel:${settings.phone}`} className={item}>
                      <Phone size={17} className="shrink-0" />
                      {settings.phone}
                    </a>
                  )}
                  {user ? (
                    <button type="button" className={item} onClick={onSignOut}>
                      <LogOut size={17} className="shrink-0" />
                      Sign out
                    </button>
                  ) : (
                    <a href="/signin" className={item}>
                      <LogIn size={17} className="shrink-0" />
                      Sign in
                    </a>
                  )}
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>,
    document.body,
  )
}
