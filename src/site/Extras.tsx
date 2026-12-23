import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowUp, BedDouble, BriefcaseBusiness, ConciergeBell, Crown, HeartHandshake, MessageCircle, Plus, Users } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { img } from './shared'

const show = (delay = 0) => ({ initial: { opacity: 0, y: 50 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.8, delay } })
const wrap = 'mx-auto max-w-6xl px-4 py-20'
const title = 'font-display text-3xl text-midnight md:text-5xl'
const curtain = { initial: { clipPath: 'inset(0 100% 0 0)' }, whileInView: { clipPath: 'inset(0 0% 0 0)' }, viewport: { once: true }, transition: { duration: 1.1, ease: 'easeInOut' as const } }

const SEEN = 'rn-intro-v2'
export const introPending = () => !sessionStorage.getItem(SEEN) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
const ease = [0.76, 0, 0.24, 1] as const

export function Intro() {
  const { settings } = useHotel()
  const [on, setOn] = useState(introPending)
  const done = () => { sessionStorage.setItem(SEEN, '1'); setOn(false) }
  useEffect(() => {
    if (!on) return
    document.body.style.overflow = 'hidden'
    const t = setTimeout(done, 3200)
    return () => { clearTimeout(t); document.body.style.overflow = '' }
  }, [on])

  return (
    <AnimatePresence>
      {on && (
        <motion.div key="intro" className="fixed inset-0 z-[60]" exit={{ opacity: 1, transition: { duration: 1.2 } }}>
          {[0, 1].map(i => <motion.div key={i} className={`absolute inset-x-0 h-1/2 bg-midnight ${i ? 'bottom-0 border-t' : 'top-0 border-b'} border-gold/40`} exit={{ y: i ? '100%' : '-100%' }} transition={{ duration: 1, delay: 0.2, ease }} />)}
          <motion.div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden text-gold" exit={{ opacity: 0, scale: 1.25 }} transition={{ duration: 0.4 }}>
            <motion.div aria-hidden className="absolute h-96 w-96 rounded-full bg-gold/15 blur-3xl" animate={{ scale: [0.6, 1.3, 1], opacity: [0, 1, 0.7] }} transition={{ duration: 2.8 }} />
            {Array.from({ length: 24 }, (_, i) => <motion.span key={i} aria-hidden className="absolute h-1 w-1 rounded-full bg-gold" style={{ left: `${(i * 41) % 100}%`, top: `${(i * 67) % 100}%` }} animate={{ y: [30, -60], opacity: [0, 1, 0] }} transition={{ duration: 2 + (i % 3) * 0.5, delay: (i % 8) * 0.2 }} />)}
            {[0, 1].map(i => <motion.div key={i} aria-hidden className={`absolute rounded-full border border-gold/30 ${i ? 'h-80 w-80' : 'h-64 w-64'}`} initial={{ scale: 0, opacity: 0, rotate: 0 }} animate={{ scale: 1, opacity: 1, rotate: i ? -90 : 90 }} transition={{ duration: 2.4, delay: i * 0.25, ease: 'easeOut' }} />)}
            <svg width="90" height="70" viewBox="0 0 90 70" fill="none" stroke="currentColor" strokeWidth="2" className="relative mb-6" aria-hidden>
              {['M10 55 L5 15 L28 32 L45 5 L62 32 L85 15 L80 55 Z', 'M10 65 H80'].map((d, i) => <motion.path key={d} d={d} {...({ initial: { pathLength: 0, fillOpacity: 0 }, animate: { pathLength: 1, fillOpacity: i ? 0 : 0.25 } } as object)} fill="currentColor" transition={{ pathLength: { duration: 1.3, delay: i * 0.6 }, fillOpacity: { delay: 1.4, duration: 0.6 } }} />)}
            </svg>
            <p aria-label={settings.name} className="relative flex overflow-hidden py-1 font-display text-4xl md:text-6xl">
              {[...settings.name].map((ch, i) => <motion.span key={i} aria-hidden className="whitespace-pre" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: 0.9 + i * 0.07, duration: 0.7, ease }}>{ch}</motion.span>)}
            </p>
            <motion.p className="relative mt-3 text-sm text-slate-300" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.9 }}>Your boutique stay begins</motion.p>
            <div className="relative mt-8 h-px w-56 bg-white/15"><motion.div className="h-full origin-left bg-gold" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 3, ease: 'easeInOut' }} /></div>
          </motion.div>
          <motion.button exit={{ opacity: 0 }} className="absolute bottom-6 right-6 rounded-full border border-white/30 px-5 py-2 text-sm text-white" onClick={done}>Skip</motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// 3D tilt that follows the mouse
export function Tilt({ children }: { children: ReactNode }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useSpring(x, { stiffness: 150, damping: 15 })
  const rotateY = useSpring(y, { stiffness: 150, damping: 15 })
  return (
    <motion.div className="h-full" style={{ rotateX, rotateY, transformPerspective: 900 }} onPointerMove={e => {
      if (e.pointerType !== 'mouse') return
      const r = e.currentTarget.getBoundingClientRect()
      y.set(((e.clientX - r.left) / r.width - 0.5) * 8)
      x.set((0.5 - (e.clientY - r.top) / r.height) * 8)
    }} onPointerLeave={() => { x.set(0); y.set(0) }}>{children}</motion.div>
  )
}

export function Story() {
  return (
    <section className={`${wrap} grid items-center gap-12 md:grid-cols-2`}>
      <div className="relative pb-16 pr-10">
        <motion.img {...curtain} src={img('1551882547-ff40c63fe5fa')} alt="Hotel exterior and pool" className="h-96 w-full rounded-3xl bg-slate-300 object-cover shadow-2xl" />
        <motion.img {...show(0.5)} src={img('1618773928121-c32242e63f39', 500)} alt="Guest room" className="absolute bottom-0 right-0 h-44 w-52 rounded-2xl border-4 border-ivory bg-slate-300 object-cover shadow-2xl" />
      </div>
      <motion.div {...show(0.2)} className="space-y-4">
        <p className="text-sm font-semibold text-gold">Our story</p>
        <h2 className={title}>A home that happens to be a hotel</h2>
        <p>Royal Nest is a residential hotel for people who want more than a bed for the night. Whether you are in town for work, a family visit, a medical appointment or an exam, the aim is the same: a clean room, a calm floor and someone at the desk who helps.</p>
        <p>Rooms range from simple non-AC singles for short budget stays to family suites with space to spread out. Pay by cash, bKash, Nagad, card or bank transfer.</p>
      </motion.div>
    </section>
  )
}

const stays = [
  [BriefcaseBusiness, 'Business stays', 'Wi-Fi, backup power and a quiet room to finish the day’s work.'],
  [Users, 'Family visits', 'Suites with room for parents and children, plus extra beds on request.'],
  [HeartHandshake, 'Couples', 'Deluxe rooms with privacy and comfort. Valid ID is needed for both guests.'],
  [BedDouble, 'Short stays', 'Affordable singles for travellers, students and exam candidates.'],
  [ConciergeBell, 'In-room service', 'Ask the front desk for room service or laundry during your stay.'],
] as const

export function Experiences() {
  return (
    <section className="relative overflow-hidden bg-midnight text-slate-300">
      {[0, 1].map(i => <motion.div key={i} aria-hidden className={`absolute h-80 w-80 rounded-full bg-gold/20 blur-3xl ${i ? 'bottom-0 right-0' : 'left-0 top-0'}`} animate={{ x: [0, i ? -80 : 80, 0], y: [0, i ? -50 : 50, 0] }} transition={{ duration: 12, repeat: Infinity }} />)}
      <div className={`${wrap} relative`}>
        <motion.h2 {...show()} className="mb-10 text-center font-display text-3xl text-white md:text-5xl">Made for your kind of stay</motion.h2>
        <div className="flex flex-wrap justify-center gap-6">{stays.map(([Icon, name, text], i) => (
          <motion.div key={name} {...show(i * 0.12)} className="w-full sm:w-[calc(50%-.75rem)] lg:w-[calc(33.333%-1rem)]">
            <Tilt>
              <div className="group relative h-full overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur transition-colors hover:border-gold">
                <span aria-hidden className="absolute -left-1/2 top-0 h-full w-1/3 -skew-x-12 bg-white/10 opacity-0 transition-all duration-700 group-hover:left-[130%] group-hover:opacity-100" />
                <Icon className="mb-4 text-gold transition-transform duration-500 group-hover:scale-125" size={32} />
                <h3 className="mb-2 font-display text-xl text-white">{name}</h3><p className="text-sm">{text}</p>
              </div>
            </Tilt>
          </motion.div>))}</div>
      </div>
    </section>
  )
}

const steps = [['Choose dates', 'Search by check-in, check-out and number of guests.'], ['Send your request', 'Pick a room category and share your contact details.'], ['Get confirmation', 'Keep your reference ID. The hotel confirms by phone.'], ['Arrive and relax', 'Show your NID or passport at the desk and settle in.']]

export function Steps() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 50%'] })
  return (
    <section className={wrap}>
      <motion.h2 {...show()} className={`${title} mb-12 text-center`}>Booking in four steps</motion.h2>
      <div ref={ref} className="relative mx-auto max-w-xl space-y-10">
        <div aria-hidden className="absolute bottom-0 left-6 top-0 w-0.5 bg-slate-200" />
        <motion.div aria-hidden className="absolute bottom-0 left-6 top-0 w-0.5 origin-top bg-gold" style={{ scaleY: scrollYProgress }} />
        {steps.map(([name, text], i) => (
          <motion.div key={name} {...show(0.1)} className="relative flex gap-6">
            <motion.span initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: 'spring', delay: 0.2 }} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-midnight font-display text-gold">{i + 1}</motion.span>
            <div><h3 className="font-display text-xl text-midnight">{name}</h3><p className="text-sm">{text}</p></div>
          </motion.div>))}
      </div>
    </section>
  )
}

export function CtaBanner() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-18%', '18%'])
  return (
    <section ref={ref} className="relative flex min-h-[24rem] items-center justify-center overflow-hidden bg-midnight px-4 text-center text-white">
      <motion.div aria-hidden style={{ y, backgroundImage: `url(${img('1542314831-068cd1dbfeeb', 1600)})` }} className="absolute -inset-y-24 inset-x-0 bg-cover bg-center opacity-40" />
      <motion.div {...show()} className="relative space-y-6">
        <h2 className="font-display text-4xl md:text-6xl">Your room is waiting</h2>
        <motion.a href="/book" className="inline-block rounded-full bg-gold px-10 py-4 font-extrabold text-midnight" whileHover={{ scale: 1.08 }} animate={{ boxShadow: ['0 0 0 0 rgba(200,162,74,.7)', '0 0 0 18px rgba(200,162,74,0)'] }} transition={{ boxShadow: { duration: 1.8, repeat: Infinity } }}>Reserve now</motion.a>
      </motion.div>
    </section>
  )
}

export function Faq() {
  const { settings } = useHotel()
  const [open, setOpen] = useState(0)
  const faqs = [
    ['What time are check-in and check-out?', `Check-in is from ${settings.checkInTime} and check-out is by ${settings.checkOutTime}. Early or late timing depends on availability and may carry a fee.`],
    ['What documents do I need?', 'Bangladeshi guests need an NID. Foreign guests need a passport and visa.'],
    ['Is my online booking confirmed immediately?', 'It is tentative until the hotel confirms it by phone.'],
    ['How can I pay?', 'Cash, bKash, Nagad, card or bank transfer.'],
    ['Can I get an extra bed?', 'Extra beds are chargeable and subject to availability. Ask when you confirm.'],
  ]
  return (
    <section className={`${wrap} max-w-3xl`}>
      <motion.h2 {...show()} className={`${title} mb-10 text-center`}>Questions guests ask</motion.h2>
      {faqs.map(([q, a], i) => (
        <motion.div key={q} {...show(i * 0.08)} className="mb-3 rounded-2xl bg-white shadow">
          <button aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold text-midnight" onClick={() => setOpen(open === i ? -1 : i)}>
            {q}<motion.span animate={{ rotate: open === i ? 45 : 0 }}><Plus className="text-gold" /></motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><p className="px-5 pb-5 text-sm">{a}</p></motion.div>}
          </AnimatePresence>
        </motion.div>))}
    </section>
  )
}

export function Floating() {
  const { settings } = useHotel()
  const [up, setUp] = useState(false)
  useEffect(() => {
    const f = () => setUp(window.scrollY > 600)
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  const digits = settings.phone.replace(/\D/g, '').replace(/^0/, '880')
  const cls = 'flex h-12 w-12 items-center justify-center rounded-full shadow-xl'
  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col gap-3">
      <AnimatePresence>{up && <motion.button aria-label="Back to top" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className={`${cls} bg-midnight text-gold`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp /></motion.button>}</AnimatePresence>
      {digits && <motion.a aria-label="Chat on WhatsApp" href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer" animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }} className={`${cls} bg-green-500 text-white`}><MessageCircle /></motion.a>}
    </div>
  )
}
