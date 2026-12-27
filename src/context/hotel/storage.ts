import { seed } from '../../data/mock'
import type { HotelData } from '../../types'

export const KEY = 'royal-nest-v1'
export const load = (): HotelData => {
  try {
    const s = localStorage.getItem(KEY)
    if (s) {
      const d: HotelData = { ...seed(), ...JSON.parse(s) }
      // Data saved before the demo contact details existed gets them now
      const { address, phone, email } = d.settings ?? {}
      if (!address && !phone && !email) {
        const demo = seed().settings
        d.settings = { ...d.settings, address: demo.address, phone: demo.phone, email: demo.email }
      }
      return {
        ...d,
        settings: { ...seed().settings, ...d.settings },
        bookings: d.bookings.map(b =>
          b.status === 'CHECKED_OUT' ? { ...b, vatRate: b.vatRate ?? 15 } : b,
        ),
        reservations: d.reservations.map(r => ({ ...r, status: r.status ?? 'Confirmed' })),
      }
    }
  } catch {
    /* use seed */
  }
  return seed()
}
