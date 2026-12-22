import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BatteryCharging, Car, Cctv, ConciergeBell, Shirt, Snowflake, Users, Wifi, X } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { day } from '../data/mock'
import { nextDay } from '../components/ReservationModal'
import Shell, { img, useCategories } from './shared'

const amenities = [[Wifi, 'Free Wi-Fi'], [BatteryCharging, '24/7 generator backup'], [Car, 'Parking'], [Snowflake, 'Air conditioning'], [ConciergeBell, 'Room service'], [Cctv, 'CCTV security'], [Shirt, 'Laundry']] as const
const gallery = ['1542314831-068cd1dbfeeb', '1566073771259-6a8506099945', '1551882547-ff40c63fe5fa', '1618773928121-c32242e63f39', '1571896349842-33c89424de2d', '1564501049412-61c2a3083791']
const reviews = [['Clean room and quick check-in. The generator kept everything running.', 'Sample guest, Dhaka'], ['Quiet rooms, good for a family stay.', 'Sample guest, Chattogram'], ['Helpful front desk, even late at night.', 'Sample guest, Sylhet']]
const title = 'mb-6 font-brand text-3xl text-navy md:text-4xl'
const section = 'mx-auto max-w-6xl scroll-mt-20 px-4 py-14'

export default function Website() {
  const { settings } = useHotel()
  const cats = useCategories()
  const go = useNavigate()
  const [q, setQ] = useState({ in: day(), out: day(1), a: '2', c: '0' })
  const [photo, setPhoto] = useState('')
  useEffect(() => { document.getElementById(location.hash.slice(1))?.scrollIntoView() }, [])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setPhoto('')
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  const digits = settings.phone.replace(/\D/g, '').replace(/^0/, '880')

  return (
    <Shell>
      <section id="home" className="flex min-h-[70vh] items-center bg-navy bg-cover bg-center px-4 pb-16 text-white" style={{ backgroundImage: `linear-gradient(90deg, rgba(16,27,51,.85), rgba(16,27,51,.3)), url(${img('1566073771259-6a8506099945', 1800)})` }}>
        <div className="mx-auto w-full max-w-6xl">
          <h1 className="max-w-2xl font-brand text-4xl md:text-6xl">A quiet nest, wherever your journey takes you</h1>
          <p className="mt-4 max-w-md">Comfortable residential rooms with round-the-clock power and care.</p>
        </div>
      </section>
      <form className="relative mx-4 -mt-16 grid max-w-5xl gap-3 rounded-xl border-t-4 border-brass bg-white p-4 text-xs shadow-xl md:grid-cols-5 lg:mx-auto" onSubmit={e => { e.preventDefault(); go(`/book?${new URLSearchParams(q)}`) }}>
        <label>Check-in<input type="date" required min={day()} className="input" value={q.in} onChange={e => setQ({ ...q, in: e.target.value, out: q.out > e.target.value ? q.out : nextDay(e.target.value || day()) })} /></label>
        <label>Check-out<input type="date" required min={nextDay(q.in || day())} className="input" value={q.out} onChange={e => setQ({ ...q, out: e.target.value })} /></label>
        <label>Adults<input type="number" min="1" max="10" required className="input" value={q.a} onChange={e => setQ({ ...q, a: e.target.value })} /></label>
        <label>Children<input type="number" min="0" max="10" required className="input" value={q.c} onChange={e => setQ({ ...q, c: e.target.value })} /></label>
        <button className="btn self-end">Check Availability</button>
      </form>

      <section id="rooms" className={section}>
        <h2 className={title}>Rooms and suites</h2>
        <div className="grid gap-6 sm:grid-cols-2">{cats.map(c => (
          <article key={c.id} className="overflow-hidden rounded-xl bg-white shadow">
            <img src={c.photo} alt={`${c.name} room`} loading="lazy" className="h-56 w-full bg-slate-300 object-cover" />
            <div className="space-y-2 p-4">
              <h3 className="font-brand text-2xl">{c.name}</h3>
              <p className="flex items-center gap-1 text-sm text-slate-500"><Users size={16} />{c.maxAdults} adults, {c.maxChildren} children</p>
              <p className="flex flex-wrap gap-1">{c.tags.map(t => <span key={t} className="rounded bg-amber-100 px-2 text-xs">{t}</span>)}</p>
              <div className="flex items-center justify-between"><p><b className="text-xl text-navy">৳{c.price}</b> / night</p><button className="btn" onClick={() => go(`/book?category=${encodeURIComponent(c.name)}`)}>Book Now</button></div>
            </div>
          </article>))}</div>
      </section>

      <section id="amenities" className={section}>
        <h2 className={title}>Amenities</h2>
        <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">{amenities.map(([Icon, label]) => <li key={label} className="flex items-center gap-3 border-b border-brass/40 pb-3 font-semibold"><Icon className="shrink-0 text-brass" />{label}</li>)}</ul>
      </section>

      <section id="gallery" className={section}>
        <h2 className={title}>Gallery</h2>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">{gallery.map((id, i) => <button key={id} onClick={() => setPhoto(id)}><img src={img(id, 600)} alt={`Hotel photo ${i + 1}`} loading="lazy" className="h-44 w-full bg-slate-300 object-cover" /></button>)}</div>
      </section>

      <section className={section}>
        <h2 className={title}>Guest reviews</h2>
        <div className="grid gap-4 md:grid-cols-3">{reviews.map(([text, who]) => <blockquote key={who} className="rounded-xl bg-white p-5 shadow">{text}<footer className="mt-3 text-sm text-slate-500">{who}</footer></blockquote>)}</div>
      </section>

      <section id="contact" className={`${section} grid gap-6 md:grid-cols-2`}>
        <div className="space-y-2">
          <h2 className={title}>Contact us</h2>
          <p>{settings.address || 'Hotel address will appear here.'}</p>
          <p>{settings.phone ? <a className="underline" href={`tel:${settings.phone}`}>{settings.phone}</a> : 'Phone number will appear here.'}</p>
          {digits && <a className="btn inline-block" href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer">Message on WhatsApp</a>}
          <p className="text-sm">Check-in from {settings.checkInTime}, check-out by {settings.checkOutTime}. Please bring your NID or passport.</p>
        </div>
        {settings.address
          ? <iframe title="Hotel location" className="h-72 w-full rounded-xl" loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`} />
          : <div className="flex h-72 items-center justify-center rounded-xl bg-slate-200 text-slate-500">Map appears after you add an address</div>}
      </section>

      {photo && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setPhoto('')}>
          <button aria-label="Close" className="absolute right-4 top-4 text-white"><X /></button>
          <img src={img(photo, 1600)} alt="Enlarged hotel photo" className="max-h-full max-w-full" />
        </div>
      )}
    </Shell>
  )
}
