import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { day, seed } from '../data/mock'
import type { Booking, Category, Floor, Guest, HotelData, PayMethod, Role, Room, RoomStatus } from '../types'

const KEY = 'royal-nest-v1'
const uid = () => Math.random().toString(36).slice(2, 10)
// Friday and Saturday are the weekend in Bangladesh
export const isWeekend = (date: string) => [5, 6].includes(new Date(date + 'T00:00:00Z').getUTCDay())
const sameId = (g: Guest, id: string) => [g.nid, g.passport].some(x => x && x.toLowerCase() === id.trim().toLowerCase())
const load = (): HotelData => {
  try { const s = localStorage.getItem(KEY); if (s) return { ...seed(), ...JSON.parse(s) } } catch { /* use seed */ }
  return seed()
}

function useStore() {
  const [data, setData] = useState<HotelData>(load)
  const [role, setRole] = useState<Role>(() => (localStorage.getItem(KEY + '-role') as Role) || 'Owner')
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { alert('Browser storage is full. The last change will be lost on reload; use smaller or fewer photos.') }
  }, [data])
  useEffect(() => { localStorage.setItem(KEY + '-role', role) }, [role])

  const commit = (action: string, fn: (d: HotelData) => Partial<HotelData>) =>
    setData(d => ({ ...d, ...fn(d), audit: [{ id: uid(), at: new Date().toISOString(), role, action }, ...d.audit] }))
  const rooms = (d: HotelData, id: string, status: RoomStatus) => d.rooms.map(r => (r.id === id ? { ...r, status } : r))

  const balance = (b: Booking) => {
    const end = b.checkedOutOn ?? b.checkOut
    const nights = Math.max(1, Math.round((Date.parse(end) - Date.parse(b.checkIn)) / 864e5))
    let stay = 0
    for (let i = 0; i < nights; i++) {
      const d = new Date(Date.parse(b.checkIn) + i * 864e5).toISOString().slice(0, 10)
      stay += isWeekend(d) ? b.weekendRate ?? b.rate : b.rate
    }
    const extras = data.folio.filter(f => f.bookingId === b.id).reduce((s, f) => s + f.amount, 0)
    const paid = data.payments.filter(p => p.bookingId === b.id).reduce((s, p) => s + p.amount, 0)
    const total = stay + extras
    return { nights, extras, total, paid, due: total - paid }
  }

  return {
    ...data, role, setRole, balance,
    checkIn(roomId: string, g: { name: string; phone: string; nid: string }, nights: number, advance: number, method: PayMethod) {
      const known = data.guests.find(x => sameId(x, g.nid))
      if (known?.blacklisted) return `${known.name} is blacklisted. Check-in is blocked.`
      const room = data.rooms.find(r => r.id === roomId)!
      const cat = data.categories.find(x => x.name === room.category)
      commit(`Check-in room ${room.number}: ${known?.name ?? g.name}`, d => {
        const guestId = known?.id ?? uid(), bookingId = uid()
        return {
          rooms: rooms(d, roomId, 'OCCUPIED'),
          guests: known ? d.guests : [...d.guests, { id: guestId, ...g }],
          bookings: [...d.bookings, { id: bookingId, roomId, guestId, rate: cat?.price ?? room.rate, weekendRate: cat?.weekendPrice, checkIn: day(), checkOut: day(nights), status: 'ACTIVE' }],
          payments: advance > 0 ? [...d.payments, { id: uid(), bookingId, amount: advance, method, date: day() }] : d.payments,
        }
      })
      return ''
    },
    saveFloor(f: Floor) {
      commit(`Saved ${f.name}`, d => ({ floors: [...d.floors.filter(x => x.id !== f.id), f].sort((a, b) => a.id - b.id) }))
    },
    saveCategory(c: Category) {
      if (data.categories.some(x => x.id !== c.id && x.name.toLowerCase() === c.name.toLowerCase())) return 'A category with this name already exists.'
      const old = data.categories.find(x => x.id === c.id)
      commit(`Saved category ${c.name}`, d => ({
        categories: old ? d.categories.map(x => (x.id === c.id ? c : x)) : [...d.categories, { ...c, id: uid() }],
        rooms: d.rooms.map(r => (r.category === old?.name ? { ...r, category: c.name, rate: c.price } : r)),
      }))
      return ''
    },
    saveRoom(room: Room) {
      if (data.rooms.some(x => x.id !== room.id && x.number === room.number)) return `Room ${room.number} already exists.`
      const rate = data.categories.find(x => x.name === room.category)?.price ?? room.rate
      commit(`Saved room ${room.number}`, d => ({
        rooms: (room.id ? d.rooms.map(x => (x.id === room.id ? { ...room, rate } : x)) : [...d.rooms, { ...room, id: uid(), rate }]).sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true })),
      }))
      return ''
    },
    deleteRoom(room: Room) {
      if (room.status === 'OCCUPIED' || data.bookings.some(b => b.roomId === room.id)) return 'This room has booking history, so it cannot be deleted. Set it to maintenance instead.'
      commit(`Deleted room ${room.number}`, d => ({ rooms: d.rooms.filter(x => x.id !== room.id) }))
      return ''
    },
    saveGuest(g: Guest) {
      const idNo = (g.foreign ? g.passport : g.nid) ?? ''
      if (data.guests.some(x => x.id !== g.id && sameId(x, idNo))) return 'Another guest already has this NID or passport number.'
      commit(`Saved guest ${g.name}`, d => ({ guests: g.id ? d.guests.map(x => (x.id === g.id ? g : x)) : [...d.guests, { ...g, id: uid() }] }))
      return ''
    },
    flagGuest(g: Guest, flag: 'vip' | 'blacklisted') {
      commit(`${g[flag] ? 'Removed' : 'Set'} ${flag}: ${g.name}`, d => ({ guests: d.guests.map(x => (x.id === g.id ? { ...x, [flag]: !x[flag] } : x)) }))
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
