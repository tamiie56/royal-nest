import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { isWeekend, useHotel } from '../context/HotelContext'
import { day } from '../data/mock'
import type { RoomStatus } from '../types'

export const tone: Record<RoomStatus, string> = {
  AVAILABLE: 'border-green-800 bg-green-800 text-white',
  OCCUPIED: 'border-red-800 bg-red-800 text-white',
  DIRTY: 'border-amber-700 bg-amber-700 text-white',
  MAINTENANCE: 'border-gray-700 bg-gray-700 text-white',
}
export default function RoomModal({ roomId, onClose }: { roomId: string; onClose: () => void }) {
  const h = useHotel()
  const room = h.rooms.find(r => r.id === roomId)!
  const booking = h.bookings.find(b => b.roomId === roomId && b.status === 'ACTIVE')
  const guest = h.guests.find(g => g.id === booking?.guestId)
  const bill = booking && h.balance(booking)
  const cat = h.categories.find(c => c.name === room.category)
  const rate = (isWeekend(day()) ? cat?.weekendPrice : cat?.price) ?? room.rate
  const desk = h.role !== 'Housekeeping'

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-md space-y-3 overflow-y-auto rounded-xl bg-white p-5"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between">
          <div>
            <h3 className="font-brand text-2xl text-navy">Room {room.number}</h3>
            <p className="text-sm text-slate-500">
              {room.category}, ৳{rate}/night, {room.status.toLowerCase()}
            </p>
          </div>
          <button aria-label="Close" onClick={onClose}>
            <X />
          </button>
        </div>

        {room.status === 'AVAILABLE' && desk && (
          <Link className="btn block text-center" to={`/front-desk/check-in?room=${roomId}`}>
            Check in
          </Link>
        )}

        {booking && bill && (
          <>
            <p className="text-sm">
              <b>{guest?.name}</b>, {guest?.phone}
              <br />
              {booking.checkIn} to {booking.checkOut} ({bill.nights} night
              {bill.nights > 1 ? 's' : ''})
            </p>
            {desk && (
              <>
                <p className="rounded-md bg-slate-800 p-3 text-sm text-white">
                  Total ৳{bill.total}, paid ৳{bill.paid}, <b>due ৳{bill.due}</b>
                </p>
                <Link className="btn block text-center" to={`/billing/${booking.id}`}>
                  Folio, payment and check-out
                </Link>
              </>
            )}
          </>
        )}

        {room.status === 'DIRTY' && (
          <button className="btn w-full" onClick={() => h.setRoomStatus(roomId, 'AVAILABLE')}>
            Mark clean
          </button>
        )}
        {room.status === 'MAINTENANCE' && (
          <>
            <p className="text-sm">
              {h.tickets.find(t => t.roomId === roomId && t.status === 'OPEN')?.issue}
            </p>
            {(h.role === 'Owner' || h.role === 'Manager') && (
              <button className="btn w-full" onClick={() => h.setRoomStatus(roomId, 'AVAILABLE')}>
                Mark repaired
              </button>
            )}
          </>
        )}
        {room.status === 'AVAILABLE' && !desk && (
          <p className="text-sm text-slate-500">
            Room is ready. Check-in is handled by the front desk.
          </p>
        )}
      </div>
    </div>
  )
}
