import { day } from '../../data/mock'
import type { ResStatus, Reservation } from '../../types'
import { uid, roomNumber } from './helpers'
import type { queries } from './queries'
import type { Store } from './store'

export const reservationActions = ({
  commit,
  data,
  conflict,
}: Store & ReturnType<typeof queries>) => ({
  addReservation(r: Omit<Reservation, 'id'> & { id?: string }, by?: 'Website') {
    if (r.checkIn < day() || r.checkOut <= r.checkIn)
      return 'Check-in cannot be in the past, and check-out must be after it.'
    if (data.guests.some(g => g.blacklisted && g.phone === r.phone))
      return 'This phone number belongs to a blacklisted guest.'
    if (conflict(r.roomId, r.checkIn, r.checkOut))
      return 'Double booking: this room is already taken for some of these dates.'
    const id = r.id ?? uid()
    // `by` is set by the public website, so the audit log does not blame the signed in role
    commit(
      `Reserve room ${roomNumber(data, r.roomId)} for ${r.name}${r.advance ? `, advance ৳${r.advance}` : ''}`,
      d => ({
        reservations: [...d.reservations, { ...r, id }],
        payments: r.advance
          ? [
              ...d.payments,
              {
                id: uid(),
                bookingId: id,
                amount: r.advance,
                method: r.method ?? 'Cash',
                date: day(),
                at: new Date().toISOString(),
              },
            ]
          : d.payments,
      }),
      by,
    )
    return ''
  },
  setResStatus(id: string, status: ResStatus, refund?: number, note?: string) {
    const paid = data.payments.find(p => p.bookingId === id)
    commit(
      `Reservation ${status}: ${data.reservations.find(r => r.id === id)?.name}${refund ? `, refund ৳${refund}` : ''}`,
      d => ({
        reservations: d.reservations.map(r =>
          r.id === id ? { ...r, status, refund: refund ?? r.refund, note: note ?? r.note } : r,
        ),
        // A refund is money going out, so it is stored as a negative payment
        payments:
          refund && paid
            ? [
                ...d.payments,
                {
                  id: uid(),
                  bookingId: id,
                  amount: -refund,
                  method: paid.method,
                  date: day(),
                  at: new Date().toISOString(),
                },
              ]
            : d.payments,
      }),
    )
  },
  updateReservation(r: Reservation) {
    const old = data.reservations.find(x => x.id === r.id)
    if ((r.checkIn !== old?.checkIn && r.checkIn < day()) || r.checkOut <= r.checkIn)
      return 'Check-in cannot be moved to the past, and check-out must be after it.'
    if (conflict(r.roomId, r.checkIn, r.checkOut, '', r.id))
      return 'Double booking: this room is already taken for some of these dates.'
    commit(`Edited reservation: ${r.name}, room ${roomNumber(data, r.roomId)}`, d => ({
      reservations: d.reservations.map(x => (x.id === r.id ? r : x)),
    }))
    return ''
  },
})
