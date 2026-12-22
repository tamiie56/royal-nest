import { useState } from 'react'
import { useHotel } from '../context/HotelContext'
import { day } from '../data/mock'
import RoomModal, { tone } from '../components/RoomModal'

export default function Dashboard() {
  const { floors, rooms, bookings, payments, guests, role } = useHotel()
  const [selected, setSelected] = useState<string | null>(null)
  const count = (s: string) => rooms.filter(r => r.status === s).length
  const kpis: [string, string | number][] = [
    ["Today's check-ins", bookings.filter(b => b.checkIn === day()).length],
    ["Today's check-outs", bookings.filter(b => b.checkedOutOn === day()).length],
    ['Due to check out', bookings.filter(b => b.status === 'ACTIVE' && b.checkOut <= day()).length],
    ['Available', count('AVAILABLE')], ['Occupied', count('OCCUPIED')], ['Dirty', count('DIRTY')], ['Maintenance', count('MAINTENANCE')],
    ['Occupancy', `${Math.round((count('OCCUPIED') / (rooms.length || 1)) * 100)}%`],
  ]
  if (role === 'Owner' || role === 'Manager')
    kpis.push(["Today's collection", `৳${payments.filter(p => p.date === day()).reduce((s, p) => s + p.amount, 0).toLocaleString('en-IN')}`])
  const guestIn = (roomId: string) => guests.find(g => g.id === bookings.find(b => b.roomId === roomId && b.status === 'ACTIVE')?.guestId)?.name

  return (
    <div className="space-y-6">
      <h1 className="font-brand text-3xl text-navy">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {kpis.map(([label, value]) => (
          <div key={label} className="rounded-lg border-l-4 border-brass bg-white p-4">
            <p className="text-xs text-slate-500">{label}</p><p className="text-2xl font-extrabold text-navy">{value}</p>
          </div>
        ))}
      </div>
      {[...floors].reverse().map(({ id: floor, name }) => (
        <section key={floor}>
          <h2 className="mb-2 font-brand text-xl">{name}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {rooms.filter(r => r.floor === floor).map(r => (
              <button key={r.id} onClick={() => setSelected(r.id)} className={`rounded-lg border-t-8 p-3 text-left hover:shadow-md ${tone[r.status]}`}>
                <span className="block text-2xl font-extrabold">{r.number}</span>
                <span className="block text-xs">{r.category}</span>
                <span className="mt-2 block truncate text-xs font-semibold">{guestIn(r.id) ?? r.status.toLowerCase()}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
      {selected && <RoomModal key={selected} roomId={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
