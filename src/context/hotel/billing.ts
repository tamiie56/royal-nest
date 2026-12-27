import { day } from '../../data/mock'
import type { Booking, Discount, PayMethod } from '../../types'
import { uid, roomNumber } from './helpers'
import type { Store } from './store'

export const billingActions = ({ commit, data }: Store) => ({
  removeEntry(kind: 'folio' | 'payments', id: string) {
    const x = data[kind].find(e => e.id === id)
    if (x)
      commit(`Removed ${kind === 'folio' ? 'charge' : 'payment'} ৳${x.amount}`, d =>
        kind === 'folio'
          ? { folio: d.folio.filter(e => e.id !== id) }
          : { payments: d.payments.filter(e => e.id !== id) },
      )
  },
  addCharge(bookingId: string, description: string, amount: number) {
    commit(`Charge ৳${amount}: ${description}`, d => ({
      folio: [...d.folio, { id: uid(), bookingId, description, amount, date: day() }],
    }))
  },
  addPayment(bookingId: string, amount: number, method: PayMethod) {
    commit(`Payment ৳${amount} (${method})`, d => ({
      payments: [
        ...d.payments,
        { id: uid(), bookingId, amount, method, date: day(), at: new Date().toISOString() },
      ],
    }))
  },
  setBill(b: Booking, change: { discount?: Discount; vatExclusive?: boolean }) {
    const note =
      'discount' in change
        ? change.discount
          ? `Discount ${change.discount.value}${change.discount.type === 'percent' ? '%' : ' BDT'}: ${change.discount.reason}`
          : 'Discount removed'
        : `VAT ${change.vatExclusive ? 'exclusive' : 'inclusive'}`
    commit(`Room ${roomNumber(data, b.roomId)}: ${note}`, d => ({
      bookings: d.bookings.map(x => (x.id === b.id ? { ...x, ...change } : x)),
    }))
  },
})
