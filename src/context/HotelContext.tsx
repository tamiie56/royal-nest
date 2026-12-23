import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { day, seed } from '../data/mock'
import type { Discount, Booking, Category, Floor, Guest, HotelData, PayMethod, Role, Reservation, ResStatus, Room, RoomStatus, Source } from '../types'

const KEY = 'royal-nest-v1'
export const uid = () => Math.random().toString(36).slice(2, 10)
// Friday and Saturday are the weekend in Bangladesh
export const isWeekend = (date: string) => [5, 6].includes(new Date(date + 'T00:00:00Z').getUTCDay())
const sameId = (g: Guest, id: string) => [g.nid, g.passport].some(x => x && x.toLowerCase() === id.trim().toLowerCase())
const stayCost = (from: string, nights: number, rate: number, weekend = rate) =>
  Array.from({ length: nights }, (_, i) => (isWeekend(new Date(Date.parse(from) + i * 864e5).toISOString().slice(0, 10)) ? weekend : rate)).reduce((a, b) => a + b, 0)
const nightsBetween = (a: string, b: string) => Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 864e5))
export const holds = (r: Reservation) => r.status === 'Confirmed' || r.status === 'Tentative'
export interface CheckInInput { roomIds: string[]; guest: Guest; extras: { name: string; nid: string }[]; checkOut: string; source: Source; advance: number; method: PayMethod; deposit: number; reservationId?: string }
const load = (): HotelData => {
  try { const s = localStorage.getItem(KEY); if (s) {
      const d: HotelData = { ...seed(), ...JSON.parse(s) }
      return { ...d, settings: { ...seed().settings, ...d.settings }, bookings: d.bookings.map(b => (b.status === 'CHECKED_OUT' ? { ...b, vatRate: b.vatRate ?? 15 } : b)), reservations: d.reservations.map(r => ({ ...r, status: r.status ?? 'Confirmed' })) }
    } } catch { /* use seed */ }
  return seed()
}

function useStore() {
  const [data, setData] = useState<HotelData>(load)
  const [role, setRole] = useState<Role>(() => (localStorage.getItem(KEY + '-role') as Role) || 'Owner')
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { alert('Browser storage is full. The last change will be lost on reload; use smaller or fewer photos.') }
  }, [data])
  useEffect(() => { localStorage.setItem(KEY + '-role', role) }, [role])

  // Keeps an open admin tab in step with bookings made in another tab
  useEffect(() => {
    const sync = (e: StorageEvent) => { if (e.key === KEY) setData(load()) }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const commit = (action: string, fn: (d: HotelData) => Partial<HotelData>) =>
    setData(d => ({ ...d, ...fn(d), audit: [{ id: uid(), at: new Date().toISOString(), role, action }, ...d.audit] }))
  const rooms = (d: HotelData, id: string, status: RoomStatus) => d.rooms.map(r => (r.id === id ? { ...r, status } : r))

  const balance = (b: Booking) => {
    const end = b.billTo ?? b.checkedOutOn ?? (b.checkOut > day() ? b.checkOut : day())
    const nights = nightsBetween(b.checkIn, end)
    const stay = stayCost(b.checkIn, nights, b.rate, b.weekendRate)
    const extras = data.folio.filter(f => f.bookingId === b.id).reduce((s, f) => s + f.amount, 0)
    const paid = data.payments.filter(p => p.bookingId === b.id).reduce((s, p) => s + p.amount, 0)
    const subtotal = stay + extras
    const d = b.discount
    const discount = d ? Math.min(subtotal, d.type === 'percent' ? Math.round((subtotal * d.value) / 100) : d.value) : 0
    const net = subtotal - discount
    const vatRate = b.vatRate ?? data.settings.vat
    const vat = Math.round((net * vatRate) / (b.vatExclusive ? 100 : 100 + vatRate))
    const total = b.vatExclusive ? net + vat : net
    return { nights, stay, extras, subtotal, discount, vat, total, paid, due: total - paid, vatRate }
  }

  const conflict = (roomId: string, from: string, to: string, skipBooking = '', skipRes = '') =>
    data.reservations.some(r => holds(r) && r.id !== skipRes && r.roomId === roomId && r.checkIn < to && r.checkOut > from) ||
    data.bookings.some(b => b.id !== skipBooking && b.status === 'ACTIVE' && b.roomId === roomId && b.checkIn < to && b.checkOut > from)
  const num = (id: string) => data.rooms.find(r => r.id === id)?.number ?? id

  return {
    ...data, commit, role, setRole, balance, conflict,
    checkIn(x: CheckInInput) {
      const known = x.guest.id ? data.guests.find(g => g.id === x.guest.id) : data.guests.find(g => sameId(g, x.guest.nid))
      const banned = known?.blacklisted ? known : data.guests.find(g => g.blacklisted && x.extras.some(e => e.nid && sameId(g, e.nid)))
      if (banned) return `${banned.name} is blacklisted. Check-in is blocked.`
      if (!x.roomIds.length) return 'Select at least one room.'
      if (x.checkOut <= day()) return 'Check-out date must be after today.'
      const busy = x.roomIds.find(id => data.rooms.find(r => r.id === id)?.status !== 'AVAILABLE' || conflict(id, day(), x.checkOut, '', x.reservationId))
      if (busy) return `Room ${num(busy)} is not free for these dates.`
      const capacity = x.roomIds.reduce((sum, id) => { const c = data.categories.find(k => k.name === data.rooms.find(r => r.id === id)?.category); return sum + (c ? c.maxAdults + c.maxChildren : 99) }, 0)
      if (1 + x.extras.filter(e => e.name).length > capacity) return `The selected rooms hold ${capacity} guests at most. Add another room.`
      const guestId = known?.id ?? uid(), groupId = x.roomIds.length > 1 ? uid() : undefined
      let left = x.advance
      const made = x.roomIds.map((roomId, i) => {
        const room = data.rooms.find(r => r.id === roomId)!
        const cat = data.categories.find(k => k.name === room.category)
        const b: Booking = { id: uid(), roomId, guestId, groupId, source: x.source, checkIn: day(), checkOut: x.checkOut, rate: cat?.price ?? room.rate, weekendRate: cat?.weekendPrice, status: 'ACTIVE', deposit: i ? 0 : x.deposit, depositMethod: x.method, depositAt: new Date().toISOString(), extraGuests: i ? [] : x.extras.filter(e => e.name) }
        // Split the advance room by room; any surplus stays on the last room
        const paid = i === x.roomIds.length - 1 ? left : Math.min(left, stayCost(day(), nightsBetween(day(), x.checkOut), b.rate, b.weekendRate))
        left -= paid
        return { b, paid }
      })
      commit(`Check-in room ${x.roomIds.map(num).join(', ')}: ${known?.name ?? x.guest.name}`, d => ({
        rooms: d.rooms.map(r => (x.roomIds.includes(r.id) ? { ...r, status: 'OCCUPIED' } : r)),
        guests: known ? d.guests : [...d.guests, { ...x.guest, id: guestId }],
        bookings: [...d.bookings, ...made.map(m => m.b)],
        payments: [...d.payments.map(p => (p.bookingId === x.reservationId ? { ...p, bookingId: made[0].b.id } : p)), ...made.filter(m => m.paid > 0).map(m => ({ id: uid(), bookingId: m.b.id, amount: m.paid, method: x.method, date: day(), at: new Date().toISOString() }))],
        reservations: d.reservations.filter(r => r.id !== x.reservationId),
      }))
      return ''
    },
    transfer(b: Booking, to: string) {
      if (data.rooms.find(r => r.id === to)?.status !== 'AVAILABLE' || conflict(to, day(), b.checkOut)) return 'That room is not free until check-out.'
      commit(`Transfer room ${num(b.roomId)} to ${num(to)}`, d => ({
        rooms: rooms({ ...d, rooms: rooms(d, b.roomId, 'DIRTY') }, to, 'OCCUPIED'),
        bookings: d.bookings.map(x => (x.id === b.id ? { ...x, roomId: to } : x)),
      }))
      return ''
    },
    extend(b: Booking, to: string) {
      if (to <= b.checkOut || to <= day()) return 'Pick a date after the current check-out.'
      if (conflict(b.roomId, b.checkOut, to, b.id)) return 'This room is reserved for those dates. Transfer the guest or pick an earlier date.'
      commit(`Extend room ${num(b.roomId)} to ${to}`, d => ({ bookings: d.bookings.map(x => (x.id === b.id ? { ...x, checkOut: to } : x)) }))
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
      if (room.status === 'OCCUPIED' || data.bookings.some(b => b.roomId === room.id) || data.reservations.some(r => r.roomId === room.id)) return 'This room has bookings or reservations, so it cannot be deleted. Set it to maintenance instead.'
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
    addReservation(r: Omit<Reservation, 'id'> & { id?: string }) {
      if (r.checkIn < day() || r.checkOut <= r.checkIn) return 'Check-in cannot be in the past, and check-out must be after it.'
      if (data.guests.some(g => g.blacklisted && g.phone === r.phone)) return 'This phone number belongs to a blacklisted guest.'
      if (conflict(r.roomId, r.checkIn, r.checkOut)) return 'Double booking: this room is already taken for some of these dates.'
      const id = r.id ?? uid()
      commit(`Reserve room ${num(r.roomId)} for ${r.name}${r.advance ? `, advance ৳${r.advance}` : ''}`, d => ({
        reservations: [...d.reservations, { ...r, id }],
        payments: r.advance ? [...d.payments, { id: uid(), bookingId: id, amount: r.advance, method: r.method ?? 'Cash', date: day(), at: new Date().toISOString() }] : d.payments,
      }))
      return ''
    },
    setResStatus(id: string, status: ResStatus, refund?: number, note?: string) {
      const paid = data.payments.find(p => p.bookingId === id)
      commit(`Reservation ${status}: ${data.reservations.find(r => r.id === id)?.name}${refund ? `, refund ৳${refund}` : ''}`, d => ({
        reservations: d.reservations.map(r => (r.id === id ? { ...r, status, refund: refund ?? r.refund, note: note ?? r.note } : r)),
        // A refund is money going out, so it is stored as a negative payment
        payments: refund && paid ? [...d.payments, { id: uid(), bookingId: id, amount: -refund, method: paid.method, date: day(), at: new Date().toISOString() }] : d.payments,
      }))
    },
    updateReservation(r: Reservation) {
      const old = data.reservations.find(x => x.id === r.id)
      if ((r.checkIn !== old?.checkIn && r.checkIn < day()) || r.checkOut <= r.checkIn) return 'Check-in cannot be moved to the past, and check-out must be after it.'
      if (conflict(r.roomId, r.checkIn, r.checkOut, '', r.id)) return 'Double booking: this room is already taken for some of these dates.'
      commit(`Edited reservation: ${r.name}, room ${num(r.roomId)}`, d => ({ reservations: d.reservations.map(x => (x.id === r.id ? r : x)) }))
      return ''
    },
    removeEntry(kind: 'folio' | 'payments', id: string) {
      const x = data[kind].find(e => e.id === id)
      if (x) commit(`Removed ${kind === 'folio' ? 'charge' : 'payment'} ৳${x.amount}`, d => (kind === 'folio' ? { folio: d.folio.filter(e => e.id !== id) } : { payments: d.payments.filter(e => e.id !== id) }))
    },
    deleteFloor(f: Floor) {
      if (data.rooms.some(r => r.floor === f.id)) return `${f.name} still has rooms. Move or delete them first.`
      commit(`Deleted ${f.name}`, d => ({ floors: d.floors.filter(x => x.id !== f.id) }))
      return ''
    },
    deleteCategory(c: Category) {
      if (data.rooms.some(r => r.category === c.name)) return `${c.name} is still used by rooms. Change those rooms first.`
      commit(`Deleted category ${c.name}`, d => ({ categories: d.categories.filter(x => x.id !== c.id) }))
      return ''
    },
    addCharge(bookingId: string, description: string, amount: number) {
      commit(`Charge ৳${amount}: ${description}`, d => ({ folio: [...d.folio, { id: uid(), bookingId, description, amount, date: day() }] }))
    },
    addPayment(bookingId: string, amount: number, method: PayMethod) {
      commit(`Payment ৳${amount} (${method})`, d => ({ payments: [...d.payments, { id: uid(), bookingId, amount, method, date: day(), at: new Date().toISOString() }] }))
    },
    checkOut(b: Booking, early: boolean, company: string) {
      const billTo = early || b.checkOut < day() ? day() : b.checkOut
      commit(`Check-out room ${num(b.roomId)}${company ? `, credit to ${company}` : ''}`, d => ({
        rooms: rooms(d, b.roomId, 'DIRTY'),
        bookings: d.bookings.map(x => (x.id === b.id ? { ...x, status: 'CHECKED_OUT', checkedOutOn: day(), outAt: new Date().toISOString(), vatRate: data.settings.vat, billTo, credit: company || undefined } : x)),
      }))
    },
    setBill(b: Booking, change: { discount?: Discount; vatExclusive?: boolean }) {
      const note = 'discount' in change ? (change.discount ? `Discount ${change.discount.value}${change.discount.type === 'percent' ? '%' : ' BDT'}: ${change.discount.reason}` : 'Discount removed') : `VAT ${change.vatExclusive ? 'exclusive' : 'inclusive'}`
      commit(`Room ${num(b.roomId)}: ${note}`, d => ({ bookings: d.bookings.map(x => (x.id === b.id ? { ...x, ...change } : x)) }))
    },
    setRoomStatus(roomId: string, status: RoomStatus) {
      commit(`Room ${num(roomId)} set to ${status}`, d => ({
        rooms: rooms(d, roomId, status),
        tickets: status === 'AVAILABLE' && d.rooms.find(r => r.id === roomId)?.status === 'MAINTENANCE' ? d.tickets.map(t => (t.roomId === roomId ? { ...t, status: 'RESOLVED' } : t)) : d.tickets,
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
