import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { BatteryCharging, Car, Cctv, ConciergeBell, Shirt, Snowflake, Users, Wifi, X, MapPin, Phone, Quote, Star } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { day } from '../data/mock'
import { nextDay } from '../components/ReservationModal'
import Shell, { img, useCategories } from './shared'

const amenities = [[Wifi, 'Free Wi-Fi'], [BatteryCharging, '24/7 generator backup'], [Car, 'Parking'], [Snowflake, 'Air conditioning'], [ConciergeBell, 'Room service'], [Cctv, 'CCTV security'], [Shirt, 'Laundry']] as const
const gallery = ['1542314831-068cd1dbfeeb', '1566073771259-6a8506099945', '1551882547-ff40c63fe5fa', '1618773928121-c32242e63f39', '1571896349842-33c89424de2d', '1564501049412-61c2a3083791']
const captions = ['Arrival', 'Pool and terrace', 'Garden view', 'Restful rooms', 'Leisure', 'Evenings']
const spans = ['col-span-2 row-span-2', '', 'row-span-2', '', 'col-span-2', 'col-span-2']
const reviews = [
  ['Arrived late from Chattogram and check-in took only a few minutes. The room was spotless.', 'Mahmudul H.', 'Business trip, Uttara'],
  ['We stayed with our two children. Quiet floor, hot water all morning, and very polite staff.', 'Farhana R.', 'Family stay, Dhanmondi'],
  ['Power went out in the area, but the backup kept the AC and Wi-Fi running while I worked.', 'Sajid K.', 'Remote work, Mirpur'],
]
const rise = (i = 0) => ({ initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6, delay: i * 0.1 } })
const section = 'mx-auto max-w-6xl scroll-mt-20 px-4 py-20'
const glow = 'transition duration-500 hover:-translate-y-2 hover:shadow-[0_18px_45px_rgba(200,162,74,.35)]'
const Heading = ({ kicker, text }: { kicker: string; text: string }) => (
  <motion.div {...rise()} className="mb-10 text-center">
    <p className="mb-2 text-sm font-semibold text-gold">{kicker}</p>
    <h2 className="font-display text-3xl text-midnight md:text-5xl">{text}</h2>
  </motion.div>
)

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
    <MotionConfig reducedMotion="user">
    <Shell hero>
      <section id="home" className="relative flex min-h-[90vh] items-center overflow-hidden bg-midnight px-4 text-white">
        <motion.div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${img('1566073771259-6a8506099945', 1800)})` }} initial={{ scale: 1 }} animate={{ scale: 1.15 }} transition={{ duration: 20, repeat: Infinity, repeatType: 'reverse', ease: 'linear' }} />
        <div className="absolute inset-0 bg-gradient-to-b from-midnight/80 via-midnight/45 to-midnight/90" />
        <div className="relative mx-auto w-full max-w-6xl pt-20 text-center">
          <motion.p {...rise()} className="mb-4 text-sm font-semibold text-gold">Boutique residential hotel, Bangladesh</motion.p>
          <motion.h1 {...rise(2)} className="mx-auto max-w-3xl font-display text-4xl leading-tight md:text-7xl">Where every journey finds its nest</motion.h1>
          <motion.p {...rise(4)} className="mx-auto mt-6 max-w-xl text-slate-200">Calm rooms, warm service and power that stays on through the night.</motion.p>
        </div>
      </section>
      <motion.form {...rise(3)} className="relative z-10 mx-4 -mt-20 grid max-w-5xl gap-3 rounded-3xl border border-white/60 bg-white/75 p-5 text-xs font-semibold shadow-2xl backdrop-blur-xl md:grid-cols-5 lg:mx-auto" onSubmit={e => { e.preventDefault(); go(`/book?${new URLSearchParams(q)}`) }}>
        <label>Check-in<input type="date" required min={day()} className="input" value={q.in} onChange={e => setQ({ ...q, in: e.target.value, out: q.out > e.target.value ? q.out : nextDay(e.target.value || day()) })} /></label>
        <label>Check-out<input type="date" required min={nextDay(q.in || day())} className="input" value={q.out} onChange={e => setQ({ ...q, out: e.target.value })} /></label>
        <label>Adults<input type="number" min="1" max="10" required className="input" value={q.a} onChange={e => setQ({ ...q, a: e.target.value })} /></label>
        <label>Children<input type="number" min="0" max="10" required className="input" value={q.c} onChange={e => setQ({ ...q, c: e.target.value })} /></label>
        <button className="btn self-end">Check Availability</button>
      </motion.form>

      <section id="rooms" className={section}>
        <Heading kicker="Stay with us" text="Rooms and suites" />
        <div className="grid gap-8 md:grid-cols-2">{cats.map((c, i) => (
          <motion.div key={c.id} {...rise(i % 2)}>
            <article className={`group overflow-hidden rounded-3xl bg-white shadow-lg ${glow}`}>
              <div className="relative h-72 overflow-hidden bg-slate-300">
                <img src={c.photo} alt={`${c.name} room`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                <span className="absolute left-4 top-4 rounded-full bg-midnight/80 px-3 py-1 text-xs text-gold backdrop-blur">{c.name}</span>
                <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs"><Users size={14} />{c.maxAdults} adults, {c.maxChildren} children</span>
              </div>
              <div className="space-y-3 p-6">
                <h3 className="font-display text-2xl text-midnight">{c.name}</h3>
                <p className="flex flex-wrap gap-2">{c.tags.map(t => <span key={t} className="rounded-full border border-gold/50 px-3 py-0.5 text-xs">{t}</span>)}</p>
                <div className="flex items-center justify-between border-t pt-4"><p><b className="font-display text-3xl text-gold">৳{c.price}</b> <span className="text-sm">/ night</span></p><button className="btn" onClick={() => go(`/book?category=${encodeURIComponent(c.name)}`)}>Book Now</button></div>
              </div>
            </article>
          </motion.div>))}</div>
      </section>

      <section id="amenities" className={section}>
        <Heading kicker="Comforts" text="Everything you need" />
        <div className="flex flex-wrap justify-center gap-5">{amenities.map(([Icon, label], i) => (
          <motion.div key={label} {...rise(i % 4)} className="w-[calc(50%-.65rem)] md:w-[calc(25%-.95rem)]">
            <div className={`h-full rounded-2xl border border-gold/20 bg-white p-6 text-center shadow ${glow}`}>
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-midnight text-gold"><Icon /></span>
              <p className="text-sm font-semibold text-midnight">{label}</p>
            </div>
          </motion.div>))}</div>
      </section>

      <section id="gallery" className={section}>
        <Heading kicker="A closer look" text="Gallery" />
        <div className="grid auto-rows-[10rem] grid-flow-dense grid-cols-2 gap-3 md:grid-cols-4">{gallery.map((id, i) => (
          <motion.button key={id} {...rise(i % 3)} className={`group relative overflow-hidden rounded-2xl bg-slate-300 hover:shadow-[0_0_30px_rgba(200,162,74,.5)] ${spans[i]}`} onClick={() => setPhoto(id)}>
            <img src={img(id)} alt={captions[i]} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-midnight/90 p-4 text-left font-display text-white transition md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">{captions[i]}</span>
          </motion.button>))}</div>
      </section>

      <section className={section}>
        <Heading kicker="Guest voices" text="Stays to remember" />
        <div className="grid gap-6 md:grid-cols-3">{reviews.map(([text, who, where], i) => (
          <motion.blockquote key={who} {...rise(i)} className="rounded-3xl bg-white p-7 shadow-xl shadow-slate-200">
            <Quote className="mb-3 text-gold" />
            <div role="img" aria-label="5 out of 5 stars" className="mb-3 flex gap-1 text-gold">{[1, 2, 3, 4, 5].map(n => <Star key={n} size={16} fill="currentColor" />)}</div>
            <p>{text}</p>
            <footer className="mt-4 text-sm"><b className="text-midnight">{who}</b><br />{where}</footer>
          </motion.blockquote>))}</div>
        <p className="mt-4 text-center text-xs text-slate-500">Sample reviews for design preview.</p>
      </section>

      <section id="contact" className={section}>
        <Heading kicker="Find us" text="Visit Royal Nest" />
        <motion.div {...rise()} className="grid gap-8 rounded-3xl bg-midnight p-8 text-slate-300 shadow-2xl md:grid-cols-2 md:p-12">
          <div className="space-y-4">
            <p className="flex gap-3"><MapPin className="shrink-0 text-gold" />{settings.address || 'Hotel address will appear here.'}</p>
            <p className="flex gap-3"><Phone className="shrink-0 text-gold" />{settings.phone ? <a href={`tel:${settings.phone}`}>{settings.phone}</a> : 'Phone number will appear here.'}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              {digits && <a className="rounded-full bg-gold px-5 py-2 font-semibold text-midnight" href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a>}
              {settings.address && <a className="rounded-full border border-gold px-5 py-2 text-gold" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`} target="_blank" rel="noreferrer">Get directions</a>}
            </div>
          </div>
          <div className="flex flex-col justify-center gap-3">
            {[`Check-in from ${settings.checkInTime}`, `Check-out by ${settings.checkOutTime}`, 'NID or passport required'].map(x => <span key={x} className="rounded-full border border-white/15 bg-white/5 px-5 py-3 text-center">{x}</span>)}
          </div>
        </motion.div>
      </section>

      <AnimatePresence>
        {photo && (
          <motion.div role="dialog" aria-modal="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/95 p-4" onClick={() => setPhoto('')}>
            <button aria-label="Close" className="absolute right-4 top-4 text-white"><X /></button>
            <motion.img initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} src={img(photo, 1600)} alt="Enlarged hotel photo" className="max-h-full max-w-full rounded-xl" />
          </motion.div>
        )}
      </AnimatePresence>
    </Shell>
    </MotionConfig>
  )
}
