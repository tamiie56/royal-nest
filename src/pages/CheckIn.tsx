import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { holds, useHotel } from '../context/HotelContext'
import { day } from '../data/mock'
import type { PayMethod, Source } from '../types'

export default function CheckIn() {
  const h = useHotel()
  const go = useNavigate()
  const params = useSearchParams()[0]
  const preset = params.get('room')
  const [resId, setResId] = useState('')
  const [picked, setPicked] = useState<string[]>(preset ? [preset] : [])
  const [guestId, setGuestId] = useState('')
  const [guest, setGuest] = useState({ name: '', phone: '', nid: '' })
  const [extras, setExtras] = useState<{ name: string; nid: string }[]>([])
  const [checkOut, setCheckOut] = useState(day(1))
  const [source, setSource] = useState<Source>('Walk-in')
  const [method, setMethod] = useState<PayMethod>('Cash')
  const [advance, setAdvance] = useState('')
  const [deposit, setDeposit] = useState(h.settings.deposit ? String(h.settings.deposit) : '')
  const [error, setError] = useState('')
  const loadReservation = (id: string) => {
    const r = h.reservations.find(x => x.id === id)
    setResId(id)
    setError('')
    setPicked(r ? [r.roomId] : [])
    setSource(r?.source ?? 'Walk-in')
    setCheckOut(r?.checkOut ?? day(1))
    setAdvance(r?.advance && !h.payments.some(p => p.bookingId === r.id) ? String(r.advance) : '') // an advance already on record moves over by itself
    const match = h.guests.find(g => g.phone === r?.phone)
    setGuestId(match?.id ?? '')
    setGuest({ name: r?.name ?? '', phone: r?.phone ?? '', nid: '' })
  }

  useEffect(() => {
    const id = params.get('res')
    if (id) loadReservation(id)
  }, [])
  if (h.role === 'Housekeeping') return <Navigate to="/" replace />
  const selected = h.guests.find(g => g.id === guestId)
  const banned =
    selected?.blacklisted ||
    h.guests.some(
      g =>
        g.blacklisted && [guest, ...extras].some(x => x.nid && [g.nid, g.passport].includes(x.nid)),
    )

  return (
    <form
      className="space-y-4"
      onSubmit={e => {
        e.preventDefault()
        const err = h.checkIn({
          roomIds: picked,
          guest: selected ?? { id: '', ...guest },
          extras,
          checkOut,
          source,
          method,
          advance: Number(advance),
          deposit: Number(deposit),
          reservationId: resId || undefined,
        })
        setError(err)
        if (!err) go('/front-desk/active')
      }}
    >
      <h1 className="font-brand text-3xl text-navy">Check-in</h1>
      {banned && (
        <p role="alert" className="rounded-lg bg-red-600 p-4 font-extrabold text-white">
          Blacklisted guest. Check-in is blocked, so please inform the manager.
        </p>
      )}

      <label className="block text-sm">
        Arrival type
        <select className="input" value={resId} onChange={e => loadReservation(e.target.value)}>
          <option value="">Walk-in or direct</option>
          {h.reservations
            .filter(r => holds(r) && r.checkIn <= day() && r.checkOut > day())
            .map(r => (
              <option key={r.id} value={r.id}>
                Reservation: {r.name}, room {h.rooms.find(x => x.id === r.roomId)?.number}
              </option>
            ))}
        </select>
      </label>

      <fieldset>
        <legend className="text-sm">Rooms (select more than one for a group)</legend>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {h.rooms
            .filter(r => r.status === 'AVAILABLE')
            .map(r => (
              <label
                key={r.id}
                className={`flex cursor-pointer items-center rounded-md border px-3 py-2 text-sm ${picked.includes(r.id) ? 'border-[#303030] bg-[#303030] text-white' : 'bg-white'}`}
              >
                <input
                  type="checkbox"
                  className="mr-2 shrink-0"
                  checked={picked.includes(r.id)}
                  onChange={() =>
                    setPicked(p => (p.includes(r.id) ? p.filter(x => x !== r.id) : [...p, r.id]))
                  }
                />
                {r.number}, {r.category}
              </label>
            ))}
        </div>
      </fieldset>

      <label className="block text-sm">
        Main guest
        <select className="input" value={guestId} onChange={e => setGuestId(e.target.value)}>
          <option value="">New guest</option>
          {h.guests.map(g => (
            <option key={g.id} value={g.id}>
              {g.name}, {g.phone}
              {g.blacklisted ? ' (blacklisted)' : ''}
            </option>
          ))}
        </select>
      </label>
      {!guestId && (
        <div className="grid gap-2 sm:grid-cols-3">
          {(
            [
              ['name', 'Name'],
              ['phone', 'Phone'],
              ['nid', 'NID or passport'],
            ] as const
          ).map(([k, label]) => (
            <input
              key={k}
              required
              aria-label={label}
              placeholder={label}
              className="input"
              value={guest[k]}
              onChange={e => setGuest({ ...guest, [k]: e.target.value })}
            />
          ))}
        </div>
      )}

      {extras.map((x, i) => (
        <div key={i} className="flex gap-2">
          {(['name', 'nid'] as const).map(k => (
            <input
              key={k}
              required={k === 'name'}
              placeholder={k === 'name' ? 'Additional guest name' : 'NID (optional)'}
              className="input"
              value={x[k]}
              onChange={e =>
                setExtras(extras.map((y, j) => (j === i ? { ...y, [k]: e.target.value } : y)))
              }
            />
          ))}
          <button
            type="button"
            className="text-sm underline"
            onClick={() => setExtras(extras.filter((_, j) => j !== i))}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        className="text-sm font-semibold underline"
        onClick={() => setExtras([...extras, { name: '', nid: '' }])}
      >
        Add another guest
      </button>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          Check-in date
          <input className="input" value={day()} readOnly />
        </label>
        <label className="text-sm">
          Check-out date
          <input
            type="date"
            required
            min={day(1)}
            className="input"
            value={checkOut}
            onChange={e => setCheckOut(e.target.value)}
          />
        </label>
        <label className="text-sm">
          Booking source
          <select
            className="input"
            value={source}
            onChange={e => setSource(e.target.value as Source)}
          >
            {['Walk-in', 'Phone', 'Facebook', 'Website', 'OTA'].map(s => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Payment method
          <select
            className="input"
            value={method}
            onChange={e => setMethod(e.target.value as PayMethod)}
          >
            {['Cash', 'bKash', 'Nagad', 'Card'].map(s => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Advance payment (৳)
          <input
            type="number"
            min="0"
            className="input"
            value={advance}
            onChange={e => setAdvance(e.target.value)}
          />
        </label>
        <label className="text-sm">
          Security deposit (৳)
          <input
            type="number"
            min="0"
            className="input"
            value={deposit}
            onChange={e => setDeposit(e.target.value)}
          />
        </label>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn w-full !py-3 sm:w-auto sm:!py-2" disabled={banned}>
        Check in
      </button>
    </form>
  )
}
