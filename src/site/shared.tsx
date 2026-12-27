import { useEffect, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Crown, Menu, X } from 'lucide-react'
import { getUser, signOut } from './auth'
import { useHotel } from '../context/HotelContext'

// Placeholder photos: replace with the hotel's own pictures
// Free stock clip (Mixkit License). Replace with the hotel's own video.
export const videos = [
  'https://assets.mixkit.co/videos/9902/9902-720.mp4',
  'https://assets.mixkit.co/videos/9902/9902-360.mp4',
]
export const img = (id: string, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`
const roomPhotos = [
  '1631049307264-da0ec9d70304',
  '1611892440504-42a792e24d32',
  '1590490360182-c33d57733427',
  '1582719478250-c89cae4dc85b',
]
export const roomPhoto = (i: number) => img(roomPhotos[i % roomPhotos.length])

export function useCategories() {
  const h = useHotel()
  return h.categories.map((c, i) => {
    const tags = [
      ...new Set(h.rooms.filter(r => r.category === c.name).flatMap(r => r.amenities ?? [])),
    ]
    return {
      ...c,
      photo: roomPhoto(i),
      tags: tags.length ? tags : ['Wi-Fi', c.name.includes('Non-AC') ? 'Fan' : 'AC'],
    }
  })
}

export function Navbar({ hero }: { hero?: boolean }) {
  const { settings } = useHotel()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const user = getUser()
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const links = ['Home', 'Rooms', 'Amenities', 'Gallery', 'Contact']
  const solid = !hero || scrolled || open

  return (
    <header
      className={`${hero ? 'fixed' : 'sticky'} inset-x-0 top-0 z-40 text-white transition-all duration-500 ${solid ? 'bg-midnight/80 shadow-lg backdrop-blur-xl' : ''}`}
    >
      <nav className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-4 py-4 lg:grid-cols-[1fr_auto_1fr]">
        <a href="/" className="flex items-center gap-2 font-display text-2xl text-gold">
          {settings.logo ? <img src={settings.logo} alt="" className="h-7" /> : <Crown />}
          {settings.name}
        </a>
        <div className="hidden gap-8 text-sm lg:flex">
          {links.map(x => (
            <a key={x} href={`/#${x.toLowerCase()}`} className="transition-colors hover:text-gold">
              {x}
            </a>
          ))}
        </div>
        <div className="flex items-center justify-end gap-3 text-sm">
          {user ? (
            <button
              className="hidden sm:block"
              onClick={() => {
                signOut()
                location.assign('/')
              }}
            >
              {user.name.split(' ')[0]}, sign out
            </button>
          ) : (
            <a
              href="/signin"
              className="hidden rounded-full border border-white/40 px-4 py-2 hover:border-gold hover:text-gold sm:block"
            >
              Sign In
            </a>
          )}
          <a
            href="/book"
            className="rounded-full bg-gold px-5 py-2 font-extrabold text-midnight transition hover:shadow-[0_0_24px_rgba(200,162,74,.6)]"
          >
            Book Now
          </a>
          <button
            aria-label="Menu"
            aria-expanded={open}
            className="lg:hidden"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="flex flex-col gap-4 px-4 pb-5 lg:hidden" onClick={() => setOpen(false)}>
          {links.map(x => (
            <a key={x} href={`/#${x.toLowerCase()}`}>
              {x}
            </a>
          ))}
          {user ? (
            <button
              className="text-left"
              onClick={() => {
                signOut()
                location.assign('/')
              }}
            >
              Sign out
            </button>
          ) : (
            <a href="/signin">Sign In</a>
          )}
        </div>
      )}
    </header>
  )
}

export default function Shell({ children, hero }: { children: ReactNode; hero?: boolean }) {
  const { settings } = useHotel()
  const links = ['Home', 'Rooms', 'Amenities', 'Gallery', 'Contact']
  const heading = 'mb-3 text-xs font-semibold text-gold'

  return (
    <div className="site overflow-x-clip bg-ivory font-body text-slate-700">
      <Navbar hero={hero} />
      {children}
      <footer className="bg-midnight px-4 py-14 text-sm text-slate-400">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <p className="mb-3 font-display text-2xl text-gold">{settings.name}</p>
            <p>A boutique residential hotel in Bangladesh.</p>
          </div>
          <div>
            <p className={heading}>Explore</p>
            {links.slice(1).map(x => (
              <a key={x} href={`/#${x.toLowerCase()}`} className="block py-1 hover:text-gold">
                {x}
              </a>
            ))}
          </div>
          <div>
            <p className={heading}>Contact</p>
            <p>{settings.address || 'Address coming soon'}</p>
            <p>{settings.phone}</p>
          </div>
          <div>
            <p className={heading}>Your stay</p>
            <a href="/book" className="block py-1 hover:text-gold">
              Book a room
            </a>
            <a href="/signin" className="block py-1 hover:text-gold">
              Sign in
            </a>
          </div>
        </motion.div>
        <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center gap-4 border-t border-white/10 pt-6 text-center text-sm text-slate-300 lg:flex-row lg:justify-between">
          <p className="flex flex-wrap justify-center gap-3">
            {['Privacy Policy', 'Terms & Condition', 'Refund Policy'].map((label, i) => (
              <span key={label} className="flex gap-3">
                {i > 0 && <span aria-hidden>/</span>}
                {label}
              </span>
            ))}
          </p>
          <p>
            © {new Date().getFullYear()} {settings.name}
          </p>
          <p>
            System Design &amp; Developed By :{' '}
            <a
              href="https://regantoitsolution.com/"
              target="_blank"
              rel="noreferrer"
              className="font-extrabold text-white underline underline-offset-4 hover:text-gold"
            >
              Reganto IT Solution
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}
