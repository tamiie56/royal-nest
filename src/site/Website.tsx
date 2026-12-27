import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  BatteryCharging,
  Car,
  Cctv,
  ConciergeBell,
  Shirt,
  Snowflake,
  Wifi,
  X,
  Pause,
  Play,
} from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import BookingBar from './BookingBar'
import { CtaBanner, Experiences, Faq, Floating, Intro, introPending, Steps } from './Extras'
import Shell, { img, useCategories, videos } from './shared'

const amenities = [
  [Wifi, 'Free Wi-Fi'],
  [BatteryCharging, '24/7 generator backup'],
  [Car, 'Parking'],
  [Snowflake, 'Air conditioning'],
  [ConciergeBell, 'Room service'],
  [Cctv, 'CCTV security'],
  [Shirt, 'Laundry'],
] as const
const gallery = [
  '1542314831-068cd1dbfeeb',
  '1566073771259-6a8506099945',
  '1551882547-ff40c63fe5fa',
  '1618773928121-c32242e63f39',
  '1571896349842-33c89424de2d',
  '1564501049412-61c2a3083791',
]
const reviews = [
  [
    'Arrived late from Chattogram and check-in took only a few minutes. The room was spotless.',
    'Mahmudul H.',
    'Business trip, Uttara',
  ],
  [
    'We stayed with our two children. Quiet floor, hot water all morning, and very polite staff.',
    'Farhana R.',
    'Family stay, Dhanmondi',
  ],
  [
    'Power went out in the area, but the backup kept the AC and Wi-Fi running while I worked.',
    'Sajid K.',
    'Remote work, Mirpur',
  ],
]
const captions = [
  'Arrival',
  'Pool and terrace',
  'Garden view',
  'Restful rooms',
  'Leisure',
  'Evenings',
]
const huge = 'font-display text-5xl leading-none md:text-8xl'
const lift = {
  initial: { y: '110%' },
  whileInView: { y: 0 },
  viewport: { once: true },
  transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] as const },
}
// Headline that rises out of a mask
const Title = ({ children }: { children: string }) => (
  <motion.h2
    initial="hide"
    whileInView="show"
    viewport={{ once: true }}
    className={`${huge} overflow-hidden pb-3`}
  >
    <motion.span
      className="block"
      variants={{ hide: lift.initial, show: lift.whileInView }}
      transition={lift.transition}
    >
      {children}
    </motion.span>
  </motion.h2>
)

function Word({
  p,
  range,
  children,
}: {
  p: MotionValue<number>
  range: [number, number]
  children: string
}) {
  const opacity = useTransform(p, range, [0.12, 1])
  return (
    <motion.span style={{ opacity }} className="mr-[.28em] inline-block">
      {children}
    </motion.span>
  )
}

// Words light up as the visitor scrolls
function Statement() {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] })
  const words =
    'Royal Nest is a residential hotel made for real life. Come for work, family or a short break, and find a clean room, a calm floor and people who help.'.split(
      ' ',
    )
  return (
    <p
      ref={ref}
      className="mx-auto max-w-5xl px-4 py-32 font-display text-3xl leading-snug md:text-6xl md:leading-tight"
    >
      {words.map((w, i) => (
        <Word key={i} p={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  )
}

type Cat = ReturnType<typeof useCategories>[number]
// Written from room capacity, so categories added in the admin panel get text too
const about = (c: Cat) =>
  c.maxAdults === 1
    ? 'A calm, private room for the solo traveller. Rest well after a long day of work or travel, with everything you need close at hand.'
    : c.maxAdults === 2
      ? 'A comfortable room for two, suited to couples, friends or colleagues. Unpack, unwind and enjoy a quiet night on a clean, well-made bed.'
      : 'A roomy stay for the whole family. There is space for adults and children to relax together, so longer visits feel easy.'
// Room cards pile on top of each other while scrolling
function RoomCard({
  c,
  i,
  n,
  p,
  onBook,
}: {
  c: Cat
  i: number
  n: number
  p: MotionValue<number>
  onBook: () => void
}) {
  const { settings } = useHotel()
  const scale = useTransform(p, [i / n, 1], [1, 1 - (n - i - 1) * 0.045])
  return (
    <div className="sticky mb-8 md:mb-24" style={{ top: 90 + i * 22 }}>
      <motion.article
        style={{ scale }}
        className="group grid h-[68vh] min-h-[28rem] md:h-[72vh] md:min-h-[30rem] origin-top grid-rows-2 overflow-hidden rounded-[2rem] border border-white/10 bg-[#141C30] shadow-[0_-20px_60px_rgba(0,0,0,.5)] md:grid-cols-[7fr_5fr] md:grid-rows-1"
      >
        <div className="overflow-hidden">
          <img
            src={c.photo}
            alt={`${c.name} room`}
            className="h-full w-full object-cover transition duration-1000 group-hover:scale-110"
          />
        </div>
        <div className="flex flex-col justify-between gap-3 p-6 md:p-10">
          <span className="font-display text-2xl text-gold md:text-6xl">0{i + 1}</span>
          <div>
            <h3 className="font-display text-3xl md:text-5xl">{c.name}</h3>
            <p className="mt-2 text-sm text-slate-400">
              {c.maxAdults} {c.maxAdults === 1 ? 'adult' : 'adults'}, {c.maxChildren}{' '}
              {c.maxChildren === 1 ? 'child' : 'children'} · {c.tags.join(' · ')}
            </p>
            <p className="mt-4 hidden leading-relaxed text-slate-300 md:block">{about(c)}</p>
            <dl className="mt-5 hidden gap-y-2 text-sm lg:grid [@media(max-height:760px)]:!hidden">
              {[
                ['Check-in', `from ${settings.checkInTime}`],
                ['Check-out', `by ${settings.checkOutTime}`],
                ['Weekend rate', `৳${c.weekendPrice} / night`],
                ['Extra bed', `৳${c.extraBed}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-white/5 pb-2">
                  <dt className="text-slate-400">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex items-end justify-between border-t border-white/10 pt-4">
            <p>
              <b className="font-display text-3xl text-gold">৳{c.price}</b>
              <span className="text-sm text-slate-400"> / night</span>
            </p>
            <button
              onClick={onBook}
              className="flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-extrabold text-midnight transition hover:gap-4"
            >
              Book Now <ArrowUpRight size={18} />
            </button>
          </div>
        </div>
      </motion.article>
    </div>
  )
}

// Vertical scrolling drives the photos sideways
function Film({ onPick }: { onPick: (id: string) => void }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref })
  const x = useTransform(scrollYProgress, v => `calc(${-v * 100}% + ${v * 100}vw)`)
  return (
    <section id="gallery" ref={ref} className={reduced ? 'py-20' : 'h-[300vh]'}>
      <div
        className={
          reduced
            ? 'overflow-x-auto'
            : 'sticky top-0 flex h-screen flex-col justify-center overflow-hidden'
        }
      >
        <div className="px-4 md:px-12">
          <Title>Look around</Title>
        </div>
        <motion.div
          style={reduced ? undefined : { x }}
          className="mt-8 flex w-max gap-5 px-4 md:px-12"
        >
          {gallery.map((id, i) => (
            <button
              key={id}
              onClick={() => onPick(id)}
              className={`group relative h-[52vh] w-[75vw] overflow-hidden rounded-3xl bg-slate-800 md:w-[34vw] ${i % 2 ? 'mt-10' : ''}`}
            >
              <img
                src={img(id)}
                alt={captions[i]}
                className="h-full w-full object-cover grayscale-[60%] transition duration-700 group-hover:scale-110 group-hover:grayscale-0"
              />
              <span className="absolute bottom-4 left-5 font-display text-2xl text-white">
                {captions[i]}
              </span>
            </button>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

export default function Website() {
  const { settings } = useHotel()
  const cats = useCategories()
  const go = useNavigate()
  const reduced = useReducedMotion()
  const video = useRef<HTMLVideoElement>(null)
  const hero = useRef<HTMLElement>(null)
  const stack = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(!reduced)
  const [wait] = useState(() => (introPending() ? 4.3 : 0.2))
  const [photo, setPhoto] = useState('')
  const heroScroll = useScroll({
    target: hero,
    offset: ['start start', 'end start'],
  }).scrollYProgress
  const scale = useTransform(heroScroll, [0, 1], [1, 0.82])
  const borderRadius = useTransform(heroScroll, [0, 0.6], [0, 48])
  const stackScroll = useScroll({
    target: stack,
    offset: ['start start', 'end end'],
  }).scrollYProgress
  useEffect(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setPhoto('')
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  const digits = settings.phone.replace(/\D/g, '').replace(/^0/, '880')

  return (
    <MotionConfig reducedMotion="user">
      <Shell hero>
        <Intro />
        <Floating />
        <div className="bg-midnight text-white">
          <section id="home" ref={hero} className="relative h-screen min-h-[42rem]">
            <motion.div
              style={reduced ? undefined : { scale, borderRadius }}
              className="relative flex h-full flex-col justify-end overflow-hidden px-4 pb-8 md:px-12"
            >
              <video
                ref={video}
                className="absolute inset-0 h-full w-full object-cover"
                autoPlay={!reduced}
                muted
                loop
                playsInline
                poster={img('1566073771259-6a8506099945', 1800)}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
              >
                {videos.map(src => (
                  <source key={src} src={src} type="video/mp4" />
                ))}
              </video>
              <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/30 to-midnight/50" />
              <h1 className="relative font-display text-[13vw] leading-[.95] md:mb-[2vh] md:text-[min(8.5vw,15vh)]">
                {['Stay quietly.', 'Live royally'].map((line, i) => (
                  <span
                    key={line}
                    className="-mb-[.08em] block overflow-hidden pb-[.14em] pr-[.08em]"
                  >
                    <motion.span
                      className={`block ${i ? 'italic text-gold md:pl-[12vw]' : ''}`}
                      initial={{ y: '110%' }}
                      animate={{ y: 0 }}
                      transition={{
                        delay: wait + i * 0.2,
                        duration: 1,
                        ease: lift.transition.ease,
                      }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>
              <BookingBar delay={wait + 0.6} />
              <button
                aria-label={playing ? 'Pause video' : 'Play video'}
                className="absolute right-4 top-24 rounded-full border border-white/40 p-3"
                onClick={() =>
                  video.current?.paused ? video.current.play() : video.current?.pause()
                }
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
            </motion.div>
          </section>

          <Statement />

          <section id="rooms" className="mx-auto max-w-[90rem] scroll-mt-20 px-4">
            <Title>Rooms and suites</Title>
            <div ref={stack} className="mt-12">
              {cats.map((c, i) => (
                <RoomCard
                  key={c.id}
                  c={c}
                  i={i}
                  n={cats.length}
                  p={stackScroll}
                  onBook={() => go(`/book?category=${encodeURIComponent(c.name)}`)}
                />
              ))}
            </div>
          </section>

          <section id="amenities" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 md:py-24">
            <Title>Comforts</Title>
            <ul className="mt-10 border-t border-white/10">
              {amenities.map(([Icon, label], i) => (
                <motion.li
                  key={label}
                  initial={{ opacity: 0, x: i % 2 ? 120 : -120 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                  className="group relative flex items-center gap-5 overflow-hidden border-b border-white/10 px-3 py-6"
                >
                  <span className="absolute inset-0 origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100" />
                  <span className="relative text-sm text-slate-500 group-hover:text-midnight">
                    0{i + 1}
                  </span>
                  <span className="relative font-display text-2xl transition-all duration-500 group-hover:translate-x-4 group-hover:text-midnight md:text-4xl">
                    {label}
                  </span>
                  <Icon className="relative ml-auto text-gold transition duration-500 group-hover:rotate-12 group-hover:scale-150 group-hover:text-midnight" />
                </motion.li>
              ))}
            </ul>
          </section>

          <Film onPick={setPhoto} />
          <Experiences />

          <section className="overflow-hidden py-14 md:py-24">
            <div className="px-4 md:px-12">
              <Title>Guest voices</Title>
            </div>
            <motion.div
              className="mt-10 flex w-max"
              animate={reduced ? undefined : { x: ['0%', '-50%'] }}
              transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
            >
              {[...reviews, ...reviews, ...reviews, ...reviews].map(([text, who, where], i) => (
                <blockquote
                  key={i}
                  className="mr-5 w-80 shrink-0 rounded-3xl border border-white/10 bg-white/5 p-7 md:w-[28rem]"
                >
                  <p className="text-gold">★★★★★</p>
                  <p className="my-4 font-display text-xl">{text}</p>
                  <footer className="text-sm text-slate-400">
                    {who}, {where}
                  </footer>
                </blockquote>
              ))}
            </motion.div>
            <p className="mt-4 text-center text-xs text-slate-500">
              Sample reviews for design preview.
            </p>
          </section>
        </div>

        <div className="-mt-6 rounded-t-[2.5rem] bg-ivory">
          <Steps />
          <Faq />
        </div>
        <CtaBanner />

        <section id="contact" className="scroll-mt-20 bg-midnight px-4 py-14 md:py-24 text-white">
          <div className="mx-auto max-w-6xl">
            <Title>Come find us</Title>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                ['Address', settings.address || 'Hotel address will appear here.'],
                ['Phone', settings.phone || 'Phone number will appear here.'],
                [
                  'Your stay',
                  `Check-in from ${settings.checkInTime}, check-out by ${settings.checkOutTime}. NID or passport required.`,
                ],
              ].map(([label, text], i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  whileHover={{ y: -8 }}
                  className="rounded-3xl border border-white/10 bg-white/5 p-7 hover:border-gold"
                >
                  <p className="mb-2 text-sm text-gold">{label}</p>
                  <p className="font-display text-xl">{text}</p>
                </motion.div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {digits && (
                <a
                  className="rounded-full bg-gold px-6 py-3 font-semibold text-midnight"
                  href={`https://wa.me/${digits}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Chat on WhatsApp
                </a>
              )}
              {settings.phone && (
                <a
                  className="rounded-full border border-gold px-6 py-3 text-gold"
                  href={`tel:${settings.phone}`}
                >
                  Call us
                </a>
              )}
              {settings.address && (
                <a
                  className="rounded-full border border-gold px-6 py-3 text-gold"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Get directions
                </a>
              )}
            </div>
          </div>
        </section>

        <AnimatePresence>
          {photo && (
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/95 p-4"
              onClick={() => setPhoto('')}
            >
              <button aria-label="Close" className="absolute right-4 top-4 text-white">
                <X />
              </button>
              <motion.img
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
                src={img(photo, 1600)}
                alt="Enlarged hotel photo"
                className="max-h-full max-w-full rounded-xl"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </Shell>
    </MotionConfig>
  )
}
