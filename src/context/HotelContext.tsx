import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { day, seed } from '../data/mock'
import type { Booking, HotelData, PayMethod, Role, RoomStatus } from '../types'

const KEY = 'royal-nest-v1'
const uid = () => Math.random().toString(36).slice(2, 10)
const load = (): HotelData => {
  try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s) } catch { /* use seed */ }
  return seed()
}

function useStore() {
  const [data, setData] = useState<HotelData>(load)
  const [role, setRole] = useState<Role>(() => (localStorage.getItem(KEY + '-role') as Role) || 'Owner')
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(data)) }, [data])
  useEffect(() => { localStorage.setItem(KEY + '-role', role) }, [role])

  const commit = (action: string, fn: (d: HotelData) => Partial<HotelData>) =>
    setData(d => ({ ...d, ...fn(d), audit: [{ id: uid(), at: new Date().toISOString(), role, action }, ...d.audit] }))
  const rooms = (d: HotelData, id: string, status: RoomStatus) => d.rooms.map(r => (r.id === id ? { ...r, status } : r))

  const balance = (b: Booking) => {
    const end = b.checkedOutOn ?? b.checkOut
    const nights = Math.max(1, Math.round((Date.parse(end) - Date.parse(b.checkIn)) / 864e5))
    const extras = data.folio.filter(f => f.bookingId === b.id).reduce((s, f) => s + f.amount, 0)
    const paid = data.payments.filter(p => p.bookingId === b.id).reduce((s, p) => s + p.amount, 0)
    const total = nights * b.rate + extras
    return { nights, extras, total, paid, due: total - paid }
  }

  return {
    ...data, role, setRole, balance,
    checkIn(roomId: string, g: { name: string; phone: string; nid: string }, nights: number, advance: number, method: PayMethod) {
      commit(`Check-in room ${roomId}: ${g.name}`, d => {
        const guestId = uid(), bookingId = uid()
        const rate = d.rooms.find(r => r.id === roomId)!.rate
        return {
          rooms: rooms(d, roomId, 'OCCUPIED'),
          guests: [...d.guests, { id: guestId, ...g }],
          bookings: [...d.bookings, { id: bookingId, roomId, guestId, rate, checkIn: day(), checkOut: day(nights), status: 'ACTIVE' }],
          payments: advance > 0 ? [...d.payments, { id: uid(), bookingId, amount: advance, method, date: day() }] : d.payments,
        }
      })
    },
    addCharge(bookingId: string, description: string, amount: number) {
      commit(`Charge ৳${amount}: ${description}`, d => ({ folio: [...d.folio, { id: uid(), bookingId, description, amount, date: day() }] }))
    },
    addPayment(bookingId: string, amount: number, method: PayMethod) {
      commit(`Payment ৳${amount} (${method})`, d => ({ payments: [...d.payments, { id: uid(), bookingId, amount, method, date: day() }] }))
    },
    checkOut(b: Booking) {
      commit(`Check-out room ${b.roomId}`, d => ({
        rooms: rooms(d, b.roomId, 'DIRTY'),
        bookings: d.bookings.map(x => (x.id === b.id ? { ...x, status: 'CHECKED_OUT', checkedOutOn: day() } : x)),
      }))
    },
    setRoomStatus(roomId: string, status: RoomStatus) {
      commit(`Room ${roomId} set to ${status}`, d => ({
        rooms: rooms(d, roomId, status),
        tickets: status === 'AVAILABLE' ? d.tickets.map(t => (t.roomId === roomId ? { ...t, status: 'RESOLVED' } : t)) : d.tickets,
      }))
    },
    reset: () => setData(seed()),
  }
}

const Ctx = createContext<ReturnType<typeof useStore> | null>(null)
export function HotelProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStore()}>{children}</Ctx.Provider>
}
export const useHotel = () => useContext(Ctx)!
