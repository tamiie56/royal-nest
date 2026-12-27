import { day } from '../../data/mock'
import type { Booking, HotelData } from '../../types'
import { holds, nightsBetween, stayCost } from './helpers'

export function queries(data: HotelData) {
  const balance = (b: Booking) => {
    const end = b.billTo ?? b.checkedOutOn ?? (b.checkOut > day() ? b.checkOut : day())
    const nights = nightsBetween(b.checkIn, end)
    const stay = stayCost(b.checkIn, nights, b.rate, b.weekendRate)
    const extras = data.folio.filter(f => f.bookingId === b.id).reduce((s, f) => s + f.amount, 0)
    const paid = data.payments.filter(p => p.bookingId === b.id).reduce((s, p) => s + p.amount, 0)
    const subtotal = stay + extras
    const d = b.discount
    const discount = d
      ? Math.min(subtotal, d.type === 'percent' ? Math.round((subtotal * d.value) / 100) : d.value)
      : 0
    const net = subtotal - discount
    const vatRate = b.vatRate ?? data.settings.vat
    const vat = Math.round((net * vatRate) / (b.vatExclusive ? 100 : 100 + vatRate))
    const total = b.vatExclusive ? net + vat : net
    return {
      nights,
      stay,
      extras,
      subtotal,
      discount,
      vat,
      total,
      paid,
      due: total - paid,
      vatRate,
    }
  }

  const conflict = (roomId: string, from: string, to: string, skipBooking = '', skipRes = '') =>
    data.reservations.some(
      r =>
        holds(r) && r.id !== skipRes && r.roomId === roomId && r.checkIn < to && r.checkOut > from,
    ) ||
    data.bookings.some(
      b =>
        b.id !== skipBooking &&
        b.status === 'ACTIVE' &&
        b.roomId === roomId &&
        b.checkIn < to &&
        b.checkOut > from,
    )
  return { balance, conflict }
}
