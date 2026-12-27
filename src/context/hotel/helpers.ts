import type { Guest, HotelData, Reservation, RoomStatus } from '../../types'

export const uid = () => Math.random().toString(36).slice(2, 10)
// Friday and Saturday are the weekend in Bangladesh
export const isWeekend = (date: string) =>
  [5, 6].includes(new Date(date + 'T00:00:00Z').getUTCDay())
export const sameId = (g: Guest, id: string) =>
  [g.nid, g.passport].some(x => x && x.toLowerCase() === id.trim().toLowerCase())
export const stayCost = (from: string, nights: number, rate: number, weekend = rate) =>
  Array.from({ length: nights }, (_, i) =>
    isWeekend(new Date(Date.parse(from) + i * 864e5).toISOString().slice(0, 10)) ? weekend : rate,
  ).reduce((a, b) => a + b, 0)
export const nightsBetween = (a: string, b: string) =>
  Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 864e5))
export const holds = (r: Reservation) => r.status === 'Confirmed' || r.status === 'Tentative'

export const roomNumber = (d: HotelData, id: string) => d.rooms.find(r => r.id === id)?.number ?? id
export const withRoomStatus = (d: HotelData, id: string, status: RoomStatus) =>
  d.rooms.map(r => (r.id === id ? { ...r, status } : r))
