import { day } from '../../data/mock'
import type { Booking, Guest, PayMethod, Source } from '../../types'
import { uid, sameId, stayCost, nightsBetween, roomNumber, withRoomStatus } from './helpers'
import type { queries } from './queries'
import type { Store } from './store'
export interface CheckInInput {
  roomIds: string[]
  guest: Guest
  extras: { name: string; nid: string }[]
  checkOut: string
  source: Source
  advance: number
  method: PayMethod
  deposit: number
  reservationId?: string
}

export const stayActions = ({ commit, data, conflict }: Store & ReturnType<typeof queries>) => ({
  checkIn(x: CheckInInput) {
    const known = x.guest.id
      ? data.guests.find(g => g.id === x.guest.id)
      : data.guests.find(g => sameId(g, x.guest.nid))
    const banned = known?.blacklisted
      ? known
      : data.guests.find(g => g.blacklisted && x.extras.some(e => e.nid && sameId(g, e.nid)))
    if (banned) return `${banned.name} is blacklisted. Check-in is blocked.`
    if (!x.roomIds.length) return 'Select at least one room.'
    if (x.checkOut <= day()) return 'Check-out date must be after today.'
    const busy = x.roomIds.find(
      id =>
        data.rooms.find(r => r.id === id)?.status !== 'AVAILABLE' ||
        conflict(id, day(), x.checkOut, '', x.reservationId),
    )
    if (busy) return `Room ${roomNumber(data, busy)} is not free for these dates.`
    const capacity = x.roomIds.reduce((sum, id) => {
      const c = data.categories.find(k => k.name === data.rooms.find(r => r.id === id)?.category)
      return sum + (c ? c.maxAdults + c.maxChildren : 99)
    }, 0)
    if (1 + x.extras.filter(e => e.name).length > capacity)
      return `The selected rooms hold ${capacity} guests at most. Add another room.`
    const guestId = known?.id ?? uid(),
      groupId = x.roomIds.length > 1 ? uid() : undefined
    let left = x.advance
    const made = x.roomIds.map((roomId, i) => {
      const room = data.rooms.find(r => r.id === roomId)!
      const cat = data.categories.find(k => k.name === room.category)
      const b: Booking = {
        id: uid(),
        roomId,
        guestId,
        groupId,
        source: x.source,
        checkIn: day(),
        checkOut: x.checkOut,
        rate: cat?.price ?? room.rate,
        weekendRate: cat?.weekendPrice,
        status: 'ACTIVE',
        deposit: i ? 0 : x.deposit,
        depositMethod: x.method,
        depositAt: new Date().toISOString(),
        extraGuests: i ? [] : x.extras.filter(e => e.name),
      }
      // Split the advance room by room; any surplus stays on the last room
      const paid =
        i === x.roomIds.length - 1
          ? left
          : Math.min(left, stayCost(day(), nightsBetween(day(), x.checkOut), b.rate, b.weekendRate))
      left -= paid
      return { b, paid }
    })
    commit(
      `Check-in room ${x.roomIds.map(id => roomNumber(data, id)).join(', ')}: ${known?.name ?? x.guest.name}`,
      d => ({
        rooms: d.rooms.map(r => (x.roomIds.includes(r.id) ? { ...r, status: 'OCCUPIED' } : r)),
        guests: known ? d.guests : [...d.guests, { ...x.guest, id: guestId }],
        bookings: [...d.bookings, ...made.map(m => m.b)],
        payments: [
          ...d.payments.map(p =>
            p.bookingId === x.reservationId ? { ...p, bookingId: made[0].b.id } : p,
          ),
          ...made
            .filter(m => m.paid > 0)
            .map(m => ({
              id: uid(),
              bookingId: m.b.id,
              amount: m.paid,
              method: x.method,
              date: day(),
              at: new Date().toISOString(),
            })),
        ],
        reservations: d.reservations.filter(r => r.id !== x.reservationId),
      }),
    )
    return ''
  },
  transfer(b: Booking, to: string) {
    if (
      data.rooms.find(r => r.id === to)?.status !== 'AVAILABLE' ||
      conflict(to, day(), b.checkOut)
    )
      return 'That room is not free until check-out.'
    commit(`Transfer room ${roomNumber(data, b.roomId)} to ${roomNumber(data, to)}`, d => ({
      rooms: withRoomStatus({ ...d, rooms: withRoomStatus(d, b.roomId, 'DIRTY') }, to, 'OCCUPIED'),
      bookings: d.bookings.map(x => (x.id === b.id ? { ...x, roomId: to } : x)),
    }))
    return ''
  },
  extend(b: Booking, to: string) {
    if (to <= b.checkOut || to <= day()) return 'Pick a date after the current check-out.'
    if (conflict(b.roomId, b.checkOut, to, b.id))
      return 'This room is reserved for those dates. Transfer the guest or pick an earlier date.'
    commit(`Extend room ${roomNumber(data, b.roomId)} to ${to}`, d => ({
      bookings: d.bookings.map(x => (x.id === b.id ? { ...x, checkOut: to } : x)),
    }))
    return ''
  },
  checkOut(b: Booking, early: boolean, company: string) {
    const billTo = early || b.checkOut < day() ? day() : b.checkOut
    commit(
      `Check-out room ${roomNumber(data, b.roomId)}${company ? `, credit to ${company}` : ''}`,
      d => ({
        rooms: withRoomStatus(d, b.roomId, 'DIRTY'),
        bookings: d.bookings.map(x =>
          x.id === b.id
            ? {
                ...x,
                status: 'CHECKED_OUT',
                checkedOutOn: day(),
                outAt: new Date().toISOString(),
                vatRate: data.settings.vat,
                billTo,
                credit: company || undefined,
              }
            : x,
        ),
      }),
    )
  },
})
