import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { isWeekend, useHotel } from '../context/HotelContext'
import { day } from '../data/mock'
import type { PayMethod, RoomStatus } from '../types'

export const tone: Record<RoomStatus, string> = {
  AVAILABLE: 'border-green-500 bg-green-50', OCCUPIED: 'border-red-500 bg-red-50',
  DIRTY: 'border-yellow-400 bg-yellow-50', MAINTENANCE: 'border-gray-500 bg-gray-200',
}
const methods: PayMethod[] = ['Cash', 'bKash', 'Nagad', 'Card']
const values = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
  e.currentTarget.reset()
  return v
}
const Method = () => <select name="method" className="input">{methods.map(m => <option key={m}>{m}</option>)}</select>

export default function RoomModal({ roomId, onClose }: { roomId: string; onClose: () => void }) {
  const h = useHotel()
  const [error, setError] = useState('')
  const room = h.rooms.find(r => r.id === roomId)!
  const booking = h.bookings.find(b => b.roomId === roomId && b.status === 'ACTIVE')
  const guest = h.guests.find(g => g.id === booking?.guestId)
  const bill = booking && h.balance(booking)
  const cat = h.categories.find(c => c.name === room.category)
  const rate = (isWeekend(day()) ? cat?.weekendPrice : cat?.price) ?? room.rate
  const desk = h.role !== 'Housekeeping'

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" className="max-h-[90vh] w-full max-w-md space-y-3 overflow-y-auto rounded-xl bg-white p-5" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between">
          <div><h3 className="font-brand text-2xl text-navy">Room {room.number}</h3><p className="text-sm text-slate-500">{room.category}, ৳{rate}/night, {room.status.toLowerCase()}</p></div>
          <button aria-label="Close" onClick={onClose}><X /></button>
        </div>

        {room.status === 'AVAILABLE' && desk && (
          <form className="space-y-2" onSubmit={e => {
            const v = values(e)
            setError(h.checkIn(roomId, { name: v.name.trim(), phone: v.phone, nid: v.nid }, Number(v.nights), Number(v.advance), v.method as PayMethod))
          }}>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <input name="name" required placeholder="Guest name" className="input" />
            <input name="phone" required pattern="01[3-9][0-9]{8}" title="11-digit BD mobile number" placeholder="Mobile (01XXXXXXXXX)" className="input" />
            <input name="nid" required placeholder="NID or passport number" className="input" />
            <label className="block text-xs">Nights<input name="nights" type="number" min="1" defaultValue="1" required className="input" /></label>
            <label className="block text-xs">Advance (৳)<input name="advance" type="number" min="0" defaultValue="0" className="input" /></label>
            <Method />
            <button className="btn w-full">Check in</button>
          </form>
        )}

        {booking && bill && (
          <>
            <p className="text-sm"><b>{guest?.name}</b>, {guest?.phone}<br />{booking.checkIn} to {booking.checkOut} ({bill.nights} night{bill.nights > 1 ? 's' : ''})</p>
            {desk && <>
              <ul className="text-sm">{h.folio.filter(f => f.bookingId === booking.id).map(f => <li key={f.id} className="flex justify-between"><span>{f.description}</span><span>৳{f.amount}</span></li>)}</ul>
              {!!cat?.extraBed && <button className="text-sm font-semibold text-navy underline" onClick={() => h.addCharge(booking.id, 'Extra bed', cat.extraBed)}>Add extra bed (৳{cat.extraBed})</button>}
              <p className="rounded-md bg-slate-100 p-3 text-sm">Total ৳{bill.total}, paid ৳{bill.paid}, <b>due ৳{bill.due}</b></p>
              <form className="flex gap-2" onSubmit={e => { const v = values(e); h.addCharge(booking.id, v.desc, Number(v.amount)) }}>
                <input name="desc" required placeholder="Charge (food, laundry)" className="input" />
                <input name="amount" type="number" min="1" required placeholder="৳" className="input !w-24" />
                <button className="btn">Add</button>
              </form>
              <form className="flex gap-2" onSubmit={e => { const v = values(e); setError(''); h.addPayment(booking.id, Number(v.amount), v.method as PayMethod) }}>
                <input name="amount" type="number" min="1" required placeholder="Payment ৳" className="input" />
                <Method /><button className="btn">Pay</button>
              </form>
              <button className="btn w-full !bg-red-600" onClick={() => bill.due > 0 ? setError(`Collect the ৳${bill.due} due before check-out.`) : h.checkOut(booking)}>Check out</button>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </>}
          </>
        )}

        {room.status === 'DIRTY' && <button className="btn w-full" onClick={() => h.setRoomStatus(roomId, 'AVAILABLE')}>Mark clean</button>}
        {room.status === 'MAINTENANCE' && <>
          <p className="text-sm">{h.tickets.find(t => t.roomId === roomId && t.status === 'OPEN')?.issue}</p>
          {(h.role === 'Owner' || h.role === 'Manager') && <button className="btn w-full" onClick={() => h.setRoomStatus(roomId, 'AVAILABLE')}>Mark repaired</button>}
        </>}
        {room.status === 'AVAILABLE' && !desk && <p className="text-sm text-slate-500">Room is ready. Check-in is handled by the front desk.</p>}
      </div>
    </div>
  )
}
