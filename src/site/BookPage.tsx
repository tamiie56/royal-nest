import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { isWeekend, uid, useHotel } from '../context/HotelContext'
import { day } from '../data/mock'
import { nextDay } from '../components/ReservationModal'
import { downloadInvoice } from './invoicePdf'
import { getUser } from './auth'
import Shell, { useCategories } from './shared'

const REFS = 'royal-nest-refs'
const myRefs = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(REFS) ?? '[]')
  } catch {
    return []
  }
}

export default function BookPage() {
  const h = useHotel()
  const cats = useCategories()
  const p = useSearchParams()[0]
  const user = getUser()
  const [f, setF] = useState({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    email: user?.email ?? '',
    request: '',
    category: p.get('category') ?? '',
    checkIn: p.get('in') || day(),
    checkOut: p.get('out') || day(1),
    adults: p.get('a') || '2',
    children: p.get('c') || '0',
  })
  const [error, setError] = useState('')
  const [done, setDone] = useState<{ ref: string; summary: string } | null>(null)
  const [method, setMethod] = useState<'' | 'bKash' | 'Nagad' | 'Card'>('')
  const mine = h.reservations.filter(
    r => r.source === 'Website' && (myRefs().includes(r.id) || (!!user && r.email === user.email)),
  )
  const valid = f.checkIn >= day() && f.checkOut > f.checkIn

  const freeRoom = (category: string) =>
    !valid
      ? undefined
      : h.rooms.find(
          r =>
            r.category === category &&
            r.status !== 'MAINTENANCE' &&
            !h.conflict(r.id, f.checkIn, f.checkOut) &&
            !h.bookings.some(b => b.roomId === r.id && b.status === 'ACTIVE' && b.checkOut < day()),
        )
  const fits = (c: { maxAdults: number; maxChildren: number }) =>
    Number(f.adults) <= c.maxAdults && Number(f.children) <= c.maxChildren
  const options = cats.filter(c => fits(c) && freeRoom(c.name))
  const chosen = options.find(c => c.name === f.category)
  let total = 0
  if (chosen)
    for (let d = f.checkIn; d < f.checkOut; d = nextDay(d))
      total += isWeekend(d) ? chosen.weekendPrice : chosen.price

  const field = (
    key: 'name' | 'phone' | 'email' | 'checkIn' | 'checkOut' | 'adults' | 'children',
    label: string,
    extra: object,
  ) => (
    <label className="block text-sm">
      {label}
      <input
        className="input"
        value={f[key]}
        onChange={e => setF({ ...f, [key]: e.target.value })}
        {...extra}
      />
    </label>
  )

  return (
    <Shell>
      <main className="mx-auto min-h-[70vh] max-w-2xl px-4 py-10">
        {!h.settings.onlineBooking ? (
          <div className="space-y-2 rounded-xl bg-white p-6 text-center shadow">
            <h1 className="font-brand text-3xl text-navy">Online booking is closed</h1>
            <p>Please call the hotel to book a room. {h.settings.phone}</p>
            <a className="btn inline-block" href="/">
              Back to home
            </a>
          </div>
        ) : done ? (
          <div
            role="status"
            className="space-y-3 rounded-xl border-t-4 border-brass bg-white p-6 text-center shadow"
          >
            <h1 className="font-brand text-3xl text-navy">Booking request received</h1>
            <p>Your reference ID is</p>
            <p className="text-2xl font-extrabold text-navy">{done.ref}</p>
            <p>{done.summary}</p>
            <p className="text-sm text-slate-500">
              This booking is tentative until the hotel confirms it by phone. Please save the
              reference ID.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {h.reservations
                .filter(r => r.id === done.ref)
                .map(r => (
                  <button key={r.id} className="btn" onClick={() => downloadInvoice(r, h)}>
                    Download invoice (PDF)
                  </button>
                ))}
              <a className="btn inline-block" href="/">
                Back to home
              </a>
            </div>
          </div>
        ) : (
          <form
            className="space-y-3 rounded-xl bg-white p-6 shadow"
            onSubmit={e => {
              e.preventDefault()
              const room = chosen && freeRoom(chosen.name)
              if (!chosen || !room) return setError('Choose an available room category.')
              const ref = `RN-${uid().toUpperCase()}`
              const failed = h.addReservation(
                {
                  id: ref,
                  roomId: room.id,
                  name: f.name.trim(),
                  phone: f.phone.trim(),
                  email: f.email.trim(),
                  request: f.request.trim(),
                  adults: Number(f.adults),
                  children: Number(f.children),
                  checkIn: f.checkIn,
                  checkOut: f.checkOut,
                  source: 'Website',
                  status: 'Tentative',
                  advance: method && chosen ? chosen.price : 0,
                  method: method || undefined,
                },
                'Website',
              )
              if (failed)
                return setError('We could not complete this booking online. Please call the hotel.')
              localStorage.setItem(REFS, JSON.stringify([...myRefs(), ref]))
              setDone({
                ref,
                summary: `${chosen.name}, ${f.checkIn} to ${f.checkOut}, estimated ৳${total}`,
              })
            }}
          >
            <h1 className="font-brand text-3xl text-navy">Book your stay</h1>
            <div className="grid grid-cols-2 gap-3">
              {field('checkIn', 'Check-in', { type: 'date', required: true, min: day() })}
              {field('checkOut', 'Check-out', {
                type: 'date',
                required: true,
                min: nextDay(f.checkIn || day()),
              })}
              {field('adults', 'Adults', { type: 'number', min: 1, required: true })}
              {field('children', 'Children', { type: 'number', min: 0, required: true })}
            </div>
            <label className="block text-sm">
              Room category
              <select
                required
                className="input"
                value={chosen ? f.category : ''}
                onChange={e => setF({ ...f, category: e.target.value })}
              >
                <option value="">Choose a room</option>
                {options.map(c => (
                  <option key={c.id} value={c.name}>
                    {c.name}, from ৳{c.price}
                  </option>
                ))}
              </select>
            </label>
            {!valid && (
              <p className="text-sm text-red-600">
                Choose a check-out date after your check-in date.
              </p>
            )}
            {valid && !options.length && (
              <p className="text-sm text-red-600">
                No room is free for these dates and guests. Try other dates or fewer guests per
                room.
              </p>
            )}
            {f.category && valid && !chosen && !!options.length && (
              <p className="text-sm text-red-600">
                {f.category} is not available for this search. Please pick another room.
              </p>
            )}
            {field('name', 'Full name', { required: true })}
            {field('phone', 'Phone', { type: 'tel', required: true, pattern: '[+0-9 \\-]{7,16}' })}
            {field('email', 'Email', { type: 'email', required: true })}
            <label className="block text-sm">
              Special request
              <textarea
                className="input"
                rows={3}
                value={f.request}
                onChange={e => setF({ ...f, request: e.target.value })}
              />
            </label>
            {chosen && (
              <p className="rounded-md bg-midnight p-3 font-semibold text-white">
                Estimated total ৳{total} for one room, VAT included.
              </p>
            )}
            <label className="block text-sm">
              Payment
              <select
                className="input"
                value={method}
                onChange={e => setMethod(e.target.value as typeof method)}
              >
                <option value="">Pay at the hotel</option>
                {(['bKash', 'Nagad', 'Card'] as const).map(m => (
                  <option key={m} value={m}>
                    Demo advance by {m}
                    {chosen ? `, ৳${chosen.price}` : ''}
                  </option>
                ))}
              </select>
            </label>
            {method && (
              <p className="text-xs text-slate-500">
                This is a test payment. No money is taken and no account details are needed.
              </p>
            )}
            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
            <button className="btn w-full" disabled={!chosen}>
              {method ? 'Pay demo advance and book' : 'Request booking'}
            </button>
          </form>
        )}
        {!!mine.length && (
          <section className="mt-6 space-y-2 rounded-xl bg-white p-6 shadow">
            <h2 className="font-brand text-2xl text-navy">My bookings</h2>
            {mine.map(r => (
              <p key={r.id} className="border-t pt-2 text-sm">
                <b>{r.id}</b>, {r.checkIn} to {r.checkOut}. {r.status}
                {r.advance ? `, advance ৳${r.advance}` : ''}{' '}
                <button className="ml-2 underline" onClick={() => downloadInvoice(r, h)}>
                  Invoice PDF
                </button>
              </p>
            ))}
          </section>
        )}
      </main>
    </Shell>
  )
}
