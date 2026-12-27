import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useHotel } from '../context/HotelContext'
import { day } from '../data/mock'
import RoomModal from '../components/RoomModal'
import type { RoomStatus } from '../types'

// Dot colour and badge for each room status
const look: Partial<Record<RoomStatus, [string, string]>> = {
  AVAILABLE: ['bg-[#29845a]', 'bg-[#0c6b43] text-white'],
  OCCUPIED: ['bg-[#005bd3]', 'bg-[#00478f] text-white'],
  DIRTY: ['bg-[#ffb800]', 'bg-[#9a5b00] text-white'],
  MAINTENANCE: ['bg-[#8a8a8a]', 'bg-[#4a4a4a] text-white'],
}
const fallback: [string, string] = ['bg-[#8051ff]', 'bg-[#4b21a8] text-white']
const card = 'rounded-xl border border-[#e3e3e3] bg-white shadow-sm'
const title = (s: string) => s[0] + s.slice(1).toLowerCase()

export default function Dashboard() {
  const { floors, rooms, bookings, payments, guests, role } = useHotel()
  const [selected, setSelected] = useState<string | null>(null)
  const count = (s: string) => rooms.filter(r => r.status === s).length
  const metrics: [string, string | number][] = [
    ["Today's check-ins", bookings.filter(b => b.checkIn === day()).length],
    ["Today's check-outs", bookings.filter(b => b.checkedOutOn === day()).length],
    ['Due to check out', bookings.filter(b => b.status === 'ACTIVE' && b.checkOut <= day()).length],
    ['Occupancy', `${Math.round((count('OCCUPIED') / (rooms.length || 1)) * 100)}%`],
  ]
  if (role === 'Owner' || role === 'Manager')
    metrics.push([
      "Today's collection",
      `৳${payments
        .filter(p => p.date === day())
        .reduce((s, p) => s + p.amount, 0)
        .toLocaleString('en-IN')}`,
    ])
  const statuses = [
    ...new Set<RoomStatus>([
      'AVAILABLE',
      'OCCUPIED',
      'DIRTY',
      'MAINTENANCE',
      ...rooms.map(r => r.status),
    ]),
  ]
  const guestIn = (roomId: string) =>
    guests.find(
      g => g.id === bookings.find(b => b.roomId === roomId && b.status === 'ACTIVE')?.guestId,
    )?.name

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-brand">Dashboard</h1>
          <p className="text-[#616161]">
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
        </div>
        {role !== 'Housekeeping' && (
          <div className="flex gap-2">
            <Link
              to="/bookings"
              className="rounded-lg bg-[#e3e3e3] px-3 py-1.5 text-xs font-semibold hover:bg-[#d4d4d4]"
            >
              Reservations
            </Link>
            <Link to="/front-desk/check-in" className="btn">
              New check-in
            </Link>
          </div>
        )}
      </div>

      <div
        className={`${card} grid grid-cols-2 gap-1 p-2 sm:grid-cols-3 ${metrics.length > 4 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}
      >
        {metrics.map(([label, value]) => (
          <div key={label} className="rounded-lg px-3 py-2 hover:bg-[#f7f7f7]">
            <p className="text-xs font-semibold text-[#616161] underline decoration-dotted decoration-[#c9c9c9] underline-offset-4">
              {label}
            </p>
            <p className="mt-2 text-xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className={`${card} p-4`}>
        <div className="flex justify-between">
          <h2 className="font-brand">Room status</h2>
          <span className="text-[#616161]">{rooms.length} rooms</span>
        </div>
        <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-[#ebebeb]">
          {statuses.map(s => (
            <span
              key={s}
              className={(look[s] ?? fallback)[0]}
              style={{ width: `${(count(s) / (rooms.length || 1)) * 100}%` }}
            />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
          {statuses.map(s => (
            <li key={s} className="flex items-center gap-2">
              <i className={`h-2 w-2 rounded-full ${(look[s] ?? fallback)[0]}`} />
              {title(s)}
              <b>{count(s)}</b>
            </li>
          ))}
        </ul>
      </div>

      {[...floors].reverse().map(({ id: floor, name }) => (
        <section key={floor} className={`${card} p-4`}>
          <h2 className="mb-3 font-brand">{name}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {rooms
              .filter(r => r.floor === floor)
              .map(r => (
                <button
                  key={r.id}
                  onClick={() => setSelected(r.id)}
                  className="rounded-xl border border-[#e3e3e3] p-3 text-left transition hover:border-[#8a8a8a] hover:shadow-md"
                >
                  <span className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-lg font-bold">{r.number}</span>
                    <span
                      className={`rounded-lg px-2 py-0.5 text-[0.6875rem] font-medium ${(look[r.status] ?? fallback)[1]}`}
                    >
                      {title(r.status)}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs text-[#616161]">{r.category}</span>
                  <span className="mt-2 block truncate border-t border-[#ebebeb] pt-2 text-xs font-medium">
                    {guestIn(r.id) ?? 'No guest'}
                  </span>
                </button>
              ))}
          </div>
        </section>
      ))}
      {selected && <RoomModal key={selected} roomId={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
