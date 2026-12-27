import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { BedDouble, ConciergeBell, Crown, House, Images, MapPin, Phone, X } from 'lucide-react'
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

  // Portal: the blurred header would otherwise trap a fixed element inside itself
  return createPortal(
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <div className="site fixed inset-0 z-50 font-body lg:hidden">
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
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
              transition={{ type: 'tween', duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full w-[85%] max-w-xs flex-col overflow-y-auto rounded-r-3xl border-r border-gold/30 bg-midnight p-5 text-white shadow-2xl"
            >
              <button
                type="button"
                autoFocus
                aria-label="Close menu"
                className="absolute right-4 top-4 rounded-full border border-white/15 p-2 text-slate-300 hover:border-gold hover:text-gold"
                onClick={onClose}
              >
                <X size={18} />
              </button>

              {/* An arched doorway holds the hotel name */}
              <div className="mx-auto mt-8 flex w-44 shrink-0 flex-col items-center rounded-t-full border border-b-0 border-gold/50 bg-gradient-to-b from-gold/15 to-transparent px-3 pb-3 pt-9">
                {settings.logo ? (
                  <img src={settings.logo} alt="" className="h-9" />
                ) : (
                  <Crown size={32} strokeWidth={1.25} className="text-gold" />
                )}
                <p className="mt-2 text-center font-display text-2xl text-gold">{settings.name}</p>
              </div>

              <nav className="border-t border-gold/50" onClick={onClose}>
                {links.map(([label, Icon]) => (
                  <a
                    key={label}
                    href={`/#${label.toLowerCase()}`}
                    className="flex items-center gap-4 border-b border-white/10 px-2 py-3.5 font-display text-xl active:bg-white/5"
                  >
                    <Icon size={19} strokeWidth={1.5} className="text-gold" />
                    {label}
                  </a>
                ))}
              </nav>

              <div className="mt-auto space-y-3 pt-6 text-sm">
                {settings.phone && (
                  <a
                    href={`tel:${settings.phone}`}
                    className="flex items-center justify-center gap-2 text-slate-300"
                  >
                    <Phone size={15} className="text-gold" />
                    {settings.phone}
                  </a>
                )}
                <a
                  href="/book"
                  className="block rounded-full bg-gold py-3 text-center font-extrabold text-midnight"
                >
                  Book a room
                </a>
                {user ? (
                  <button
                    type="button"
                    className="w-full rounded-full border border-white/30 py-3"
                    onClick={onSignOut}
                  >
                    Sign out
                  </button>
                ) : (
                  <a
                    href="/signin"
                    className="block rounded-full border border-white/30 py-3 text-center"
                  >
                    Sign in
                  </a>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>,
    document.body,
  )
}
