export type Role = 'Owner' | 'Manager' | 'Receptionist' | 'Housekeeping'
export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'DIRTY' | 'MAINTENANCE'
export type RoomCategory = 'Single Non-AC' | 'Double AC' | 'Couple Deluxe' | 'Family Suite'
export type PayMethod = 'Cash' | 'bKash' | 'Nagad' | 'Card'
export interface Room { id: string; number: string; floor: number; category: RoomCategory; rate: number; status: RoomStatus }
export interface Guest { id: string; name: string; phone: string; nid: string; address?: string }
export interface Booking { id: string; roomId: string; guestId: string; checkIn: string; checkOut: string; rate: number; status: 'ACTIVE' | 'CHECKED_OUT'; checkedOutOn?: string }
export interface FolioItem { id: string; bookingId: string; description: string; amount: number; date: string }
export interface Payment { id: string; bookingId: string; amount: number; method: PayMethod; date: string }
export interface Expense { id: string; category: string; amount: number; date: string; note?: string }
export interface MaintenanceTicket { id: string; roomId: string; issue: string; status: 'OPEN' | 'RESOLVED'; date: string }
export interface LostFoundItem { id: string; roomId: string; item: string; foundOn: string; returned: boolean }
export interface Shift { id: string; staff: string; role: Role; start: string; end?: string; openingCash: number }
export interface AuditLog { id: string; at: string; role: Role; action: string }
export interface HotelData {
  rooms: Room[]; guests: Guest[]; bookings: Booking[]; folio: FolioItem[]; payments: Payment[]; expenses: Expense[]
  tickets: MaintenanceTicket[]; lostFound: LostFoundItem[]; shifts: Shift[]; audit: AuditLog[]
}
