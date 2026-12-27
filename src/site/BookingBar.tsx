import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Baby, LogIn, LogOut, Minus, Plus, Search, User } from 'lucide-react'
import { nextDay } from '../components/ReservationModal'
import { day } from '../data/mock'

const tile = 'rounded-2xl bg-ivory px-4 py-3 text-midnight'
const label = 'flex items-center gap-2 text-xs font-semibold text-slate-500'
const round =
  'flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 transition hover:border-gold hover:bg-gold disabled:pointer-events-none disabled:opacity-30'
const weekday = (date: string) =>
  date ? new Date(date + 'T00:00').toLocaleDateString('en-GB', { weekday: 'long' }) : 'Pick a date'

export default function BookingBar({ delay }: { delay: number }) {
  const go = useNavigate()
  const [q, setQ] = useState({ in: day(), out: day(1), a: '2', c: '0' })
  const nights = Math.round((Date.parse(q.out) - Date.parse(q.in)) / 864e5)

  const date = (key: 'in' | 'out', text: string, Icon: typeof LogIn, min: string) => (
    <label className={`${tile} cursor-pointer focus-within:ring-2 focus-within:ring-gold`}>
      <span className={label}>
        <Icon size={15} className="text-brass" />
        {text}
      </span>
      <input
        type="date"
        required
        min={min}
        value={q[key]}
        className="mt-1 block w-full bg-transparent text-lg font-bold outline-none [color-scheme:light]"
        onClick={e => {
          try {
            e.currentTarget.showPicker()
          } catch {
            /* the calendar icon still works */
          }
        }}
        onChange={e =>
          setQ(
            key === 'in'
              ? {
                  ...q,
                  in: e.target.value,
                  out: q.out > e.target.value ? q.out : nextDay(e.target.value || day()),
                }
              : { ...q, out: e.target.value },
          )
        }
      />
      <span className="block text-xs text-slate-500">{weekday(q[key])}</span>
    </label>
  )
  const count = (key: 'a' | 'c', text: string, Icon: typeof LogIn, min: number, hint: string) => {
    const value = Number(q[key])
    const step = (by: number) => setQ({ ...q, [key]: String(value + by) })
    return (
      <div className={tile} role="group" aria-label={text}>
        <span className={label}>
          <Icon size={15} className="text-brass" />
          {text}
        </span>
        <div className="mt-1 flex items-center justify-between">
          <button
            type="button"
            aria-label={`Fewer ${text.toLowerCase()}`}
            className={round}
            disabled={value <= min}
            onClick={() => step(-1)}
          >
            <Minus size={16} />
          </button>
          <output className="text-xl font-bold">{value}</output>
          <button
            type="button"
            aria-label={`More ${text.toLowerCase()}`}
            className={round}
            disabled={value >= 10}
            onClick={() => step(1)}
          >
            <Plus size={16} />
          </button>
        </div>
        <span className="block text-center text-xs text-slate-500">{hint}</span>
      </div>
    )
  }

  return (
    <motion.form
      aria-labelledby="booking-title"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="relative mt-4 w-full max-w-6xl self-center rounded-3xl border border-white/20 bg-midnight/60 p-4 shadow-2xl backdrop-blur-xl md:p-5"
      onSubmit={e => {
        e.preventDefault()
        go(`/book?${new URLSearchParams(q)}`)
      }}
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="booking-title" className="font-display text-2xl text-white">
          Check room availability
        </h2>
        {nights > 0 && (
          <p role="status" className="text-sm font-semibold text-gold">
            {nights} night{nights > 1 ? 's' : ''}
          </p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[1.2fr_1.2fr_1fr_1fr_auto]">
        {date('in', 'Check-in', LogIn, day())}
        {date('out', 'Check-out', LogOut, nextDay(q.in || day()))}
        {count('a', 'Adults', User, 1, 'Per room')}
        {count('c', 'Children', Baby, 0, 'Per room')}
        <button className="col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-gold px-8 py-4 text-base font-extrabold text-midnight transition hover:brightness-110 lg:col-span-1">
          <Search size={20} />
          Search rooms
        </button>
      </div>
    </motion.form>
  )
}
