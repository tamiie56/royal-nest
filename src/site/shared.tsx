import { useState, type ReactNode } from 'react'
import { Crown, Menu } from 'lucide-react'
import { getUser, signOut } from './auth'
import { useHotel } from '../context/HotelContext'

// Placeholder photos: replace with the hotel's own pictures
export const img = (id: string, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`
const roomPhotos = ['1631049307264-da0ec9d70304', '1611892440504-42a792e24d32', '1590490360182-c33d57733427', '1582719478250-c89cae4dc85b']
export const roomPhoto = (i: number) => img(roomPhotos[i % roomPhotos.length])

export function useCategories() {
  const h = useHotel()
  return h.categories.map((c, i) => {
    const tags = [...new Set(h.rooms.filter(r => r.category === c.name).flatMap(r => r.amenities ?? []))]
    return { ...c, photo: roomPhoto(i), tags: tags.length ? tags : ['Wi-Fi', c.name.includes('Non-AC') ? 'Fan' : 'AC'] }
  })
}

export default function Shell({ children }: { children: ReactNode }) {
  const { settings } = useHotel()
  const [open, setOpen] = useState(false)
  const user = getUser()
  return (
    <div className="bg-slate-50 font-sans text-slate-800">
      <header className="sticky top-0 z-30 bg-navy text-white">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <a href="/" className="mr-auto flex items-center gap-2 font-brand text-2xl text-brass">{settings.logo ? <img src={settings.logo} alt="" className="h-7" /> : <Crown />}{settings.name}</a>
          <button aria-label="Menu" aria-expanded={open} className="md:hidden" onClick={() => setOpen(!open)}><Menu /></button>
          <div onClick={() => setOpen(false)} className={`${open ? 'flex' : 'hidden'} order-last w-full flex-col gap-3 text-sm md:order-none md:flex md:w-auto md:flex-row`}>
            {['Home', 'Rooms', 'Amenities', 'Gallery', 'Contact'].map(x => <a key={x} href={`/#${x.toLowerCase()}`} className="hover:text-brass">{x}</a>)}
          </div>
          {user ? (
            <span className="flex gap-3 text-sm">Hi, {user.name.split(' ')[0]}<button className="underline" onClick={() => { signOut(); location.assign('/') }}>Sign out</button></span>
          ) : (
            <span className="flex gap-2 text-sm"><a href="/signin" className="px-2 py-2 hover:text-brass">Sign in</a><a href="/signup" className="rounded-md border border-brass px-3 py-2 text-brass">Sign up</a></span>
          )}
          <a href="/book" className="rounded-md bg-brass px-4 py-2 text-sm font-extrabold text-navy">Book Now</a>
        </nav>
      </header>
      {children}
      <footer className="flex flex-wrap justify-between gap-3 bg-navy px-6 py-8 text-sm text-slate-400">
        <span>© {new Date().getFullYear()} {settings.name}</span>
      </footer>
    </div>
  )
}
