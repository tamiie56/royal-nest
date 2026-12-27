export type Role = 'Owner' | 'Manager' | 'Receptionist' | 'Housekeeping'
export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'DIRTY' | 'MAINTENANCE'
export interface Floor {
  id: number
  name: string
}
export interface Category {
  id: string
  name: string
  price: number
  weekendPrice: number
  extraBed: number
  maxAdults: number
  maxChildren: number
}
export type PayMethod = 'Cash' | 'bKash' | 'Nagad' | 'Card' | 'Bank'
export interface Discount {
  type: 'fixed' | 'percent'
  value: number
  reason: string
}
export interface Room {
  id: string
  number: string
  floor: number
  category: string
  rate: number
  status: RoomStatus
  cleaner?: string
  amenities?: string[]
}
export interface Guest {
  id: string
  name: string
  phone: string
  nid: string
  address?: string
  fatherName?: string
  foreign?: boolean
  passport?: string
  visa?: string
  nationality?: string
  photo?: string
  nidFront?: string
  nidBack?: string
  vip?: boolean
  blacklisted?: boolean
}
export interface Booking {
  id: string
  roomId: string
  guestId: string
  checkIn: string
  checkOut: string
  rate: number
  weekendRate?: number
  status: 'ACTIVE' | 'CHECKED_OUT'
  checkedOutOn?: string
  billTo?: string
  discount?: Discount
  vatExclusive?: boolean
  credit?: string
  vatRate?: number
  depositMethod?: PayMethod
  depositAt?: string
  outAt?: string
  groupId?: string
  source?: Source
  deposit?: number
  extraGuests?: { name: string; nid: string }[]
}
export type Source = 'Walk-in' | 'Phone' | 'Facebook' | 'Website' | 'OTA'
export type ResStatus = 'Tentative' | 'Confirmed' | 'Cancelled' | 'No-Show'
export interface Reservation {
  status: ResStatus
  email?: string
  request?: string
  adults?: number
  children?: number
  advance?: number
  refund?: number
  note?: string
  method?: PayMethod
  id: string
  roomId: string
  name: string
  phone: string
  checkIn: string
  checkOut: string
  source: Source
}
export interface FolioItem {
  id: string
  bookingId: string
  description: string
  amount: number
  date: string
}
export interface Payment {
  id: string
  bookingId: string
  amount: number
  method: PayMethod
  date: string
  at?: string
}
export interface Expense {
  id: string
  category: string
  amount: number
  date: string
  note?: string
  method?: PayMethod
  at?: string
}
export interface MaintenanceTicket {
  id: string
  roomId: string
  issue: string
  status: 'OPEN' | 'RESOLVED'
  date: string
}
export interface LostFoundItem {
  id: string
  roomId: string
  item: string
  foundOn: string
  returned: boolean
}
export interface Shift {
  id: string
  staff: string
  role: Role
  start: string
  end?: string
  openingCash: number
  expected?: number
  handedOver?: number
}
export interface AuditLog {
  id: string
  at: string
  role: Role | 'Website'
  action: string
}
export interface Settings {
  name: string
  logo: string
  address: string
  phone: string
  checkInTime: string
  checkOutTime: string
  vat: number
  footer: string
  email: string
  bin: string
  bkash: string
  nagad: string
  bank: string
  receiptNote: string
  signatures: boolean
  earlyFee: number
  lateFee: number
  deposit: number
  onlineBooking: boolean
}
export interface Staff {
  id: string
  name: string
  username: string
  password: string
  role: Role
}
export interface HotelData {
  staff: Staff[]
  passwords: Partial<Record<Role, string>>
  settings: Settings
  reservations: Reservation[]
  floors: Floor[]
  categories: Category[]
  rooms: Room[]
  guests: Guest[]
  bookings: Booking[]
  folio: FolioItem[]
  payments: Payment[]
  expenses: Expense[]
  tickets: MaintenanceTicket[]
  lostFound: LostFoundItem[]
  shifts: Shift[]
  audit: AuditLog[]
}
