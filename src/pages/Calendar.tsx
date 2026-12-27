import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import Modal from '../components/Modal'
import ReservationModal, { nextDay } from '../components/ReservationModal'
import { holds, useHotel } from '../context/HotelContext'
import { day } from '../data/mock'

const DAYS = 14
const diff = (a: string, b: string) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5)
const colors = {
  Occupied: 'bg-red-500 text-white',
  Confirmed: 'bg-blue-600 text-white',
  Tentative: 'border border-dashed border-amber-300 bg-amber-700 text-white',
}
const cols = { gridTemplateColumns: `repeat(${DAYS}, minmax(4.5rem, 1fr))` }

export default function Calendar() {
  const h = useHotel()
  const [offset, setOffset] = useState(0)
  const [pick, setPick] = useState<{ roomId: string; date: string } | null>(null)
  // The bar tapped by the user, shown with its full name
  const [info, setInfo] = useState('')
  if (h.role === 'Housekeeping') return <Navigate to="/" replace />
  const dates = Array.from({ length: DAYS }, (_, i) => day(offset + i))
  const bars = [
    // An overdue stay keeps showing through tonight
    ...h.bookings
      .filter(b => b.status === 'ACTIVE')
      .map(b => ({
        id: b.id,
        roomId: b.roomId,
        from: b.checkIn,
        to: b.checkOut > day() ? b.checkOut : nextDay(day()),
        kind: 'Occupied' as const,
        name: h.guests.find(g => g.id === b.guestId)?.name,
      })),
    ...h.reservations.filter(holds).map(r => ({
      id: r.id,
      roomId: r.roomId,
      from: r.checkIn,
      to: r.checkOut,
      kind: r.status as 'Confirmed' | 'Tentative',
      name: r.name,
    })),
  ]

  return (
    <div className="space-y-3">
      <h1 className="font-brand text-3xl text-navy">Calendar</h1>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button className="btn" onClick={() => setOffset(offset - 7)}>
          Previous week
        </button>
        <button className="btn" onClick={() => setOffset(0)}>
          Today
        </button>
        <button className="btn" onClick={() => setOffset(offset + 7)}>
          Next week
        </button>
        {Object.entries(colors).map(([k, c]) => (
          <span key={k} className={`rounded px-2 py-1 text-xs ${c}`}>
            {k}
          </span>
        ))}
      </div>
      <div className="overflow-x-auto rounded-lg bg-white">
        <div className="min-w-[67rem] text-xs">
          <div className="flex border-b">
            <div className="sticky left-0 z-10 flex w-16 shrink-0 items-center justify-center border-r bg-white font-semibold">
              Room
            </div>
            <div className="grid flex-1" style={cols}>
              {dates.map(d => {
                const date = new Date(d + 'T00:00')
                return (
                  <div
                    key={d}
                    className={`flex flex-col items-center justify-center border-l py-1.5 first:border-l-0 ${d === day() ? 'bg-[#303030] text-white' : ''}`}
                  >
                    <span className={d === day() ? 'text-white/70' : 'text-[#8a8a8a]'}>
                      {date.toLocaleDateString('en-GB', { weekday: 'short' })}
                    </span>
                    <span className="whitespace-nowrap font-semibold">
                      {date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
          {h.floors.map(f => (
            <div key={f.id}>
              <p className="border-b bg-[#f1f1f1] px-3 py-1.5 font-semibold text-[#616161]">
                {f.name}
              </p>
              {h.rooms
                .filter(r => r.floor === f.id)
                .map(r => (
                  <div key={r.id} className="flex border-b">
                    <div className="sticky left-0 z-10 flex w-16 shrink-0 items-center justify-center border-r bg-white font-semibold">
                      {r.number}
                    </div>
                    <div className="grid flex-1" style={cols}>
                      {dates.map((d, i) => (
                        <button
                          key={d}
                          aria-label={`Reserve room ${r.number} on ${d}`}
                          disabled={d < day()}
                          style={{ gridArea: `1 / ${i + 1}` }}
                          className="h-10 border-l first:border-l-0 hover:bg-amber-50 disabled:bg-slate-100"
                          onClick={() => setPick({ roomId: r.id, date: d })}
                        />
                      ))}
                      {bars
                        .filter(
                          b => b.roomId === r.id && b.to > dates[0] && b.from <= dates[DAYS - 1],
                        )
                        .map(b => (
                          <button
                            type="button"
                            onClick={() => setInfo(b.id)}
                            key={b.id}
                            title={`${b.name}: ${b.from} to ${b.to} (${b.kind})`}
                            style={{
                              gridRow: 1,
                              gridColumn: `${Math.max(0, diff(b.from, dates[0])) + 1} / ${Math.min(DAYS, diff(b.to, dates[0])) + 1}`,
                            }}
                            className={`z-[5] mx-1 h-7 self-center truncate rounded-md px-2 text-left leading-7 ${b.kind === 'Tentative' ? '!leading-[1.625rem]' : ''} ${colors[b.kind]}`}
                          >
                            {b.name}
                          </button>
                        ))}
                    </div>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>
      {bars
        .filter(b => b.id === info)
        .map(b => (
          <Modal key={b.id} title={b.name ?? 'Guest'} onClose={() => setInfo('')}>
            <p>Room {h.rooms.find(r => r.id === b.roomId)?.number}</p>
            <p>
              {b.from} to {b.to} ({b.kind})
            </p>
          </Modal>
        ))}
      {pick && <ReservationModal {...pick} onClose={() => setPick(null)} />}
    </div>
  )
}
