import type { Category, HotelData, Room, RoomStatus } from '../types'

export const day = (offset = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return d.toLocaleDateString('en-CA')
}
const rates: Record<string, number> = {
  'Single Non-AC': 1200,
  'Double AC': 2500,
  'Couple Deluxe': 3500,
  'Family Suite': 5500,
}
const cats: string[] = [
  'Single Non-AC',
  'Single Non-AC',
  'Double AC',
  'Couple Deluxe',
  'Family Suite',
]
const special: Record<string, RoomStatus> = {
  '102': 'OCCUPIED',
  '104': 'DIRTY',
  '201': 'OCCUPIED',
  '203': 'OCCUPIED',
  '205': 'MAINTENANCE',
  '302': 'DIRTY',
  '304': 'OCCUPIED',
}

const categories: Category[] = Object.entries(rates).map(([name, price], i) => ({
  id: `c${i}`,
  name,
  price,
  weekendPrice: price + 300,
  extraBed: 500,
  maxAdults: [1, 2, 2, 4][i],
  maxChildren: [0, 1, 1, 2][i],
}))
const floors = [1, 2, 3].map(id => ({ id, name: `Floor ${id}` }))

export function seed(): HotelData {
  const rooms: Room[] = [1, 2, 3].flatMap(floor =>
    cats.map((category, i) => {
      const number = `${floor}0${i + 1}`
      return {
        id: number,
        number,
        floor,
        category,
        rate: rates[category],
        status: special[number] ?? 'AVAILABLE',
      }
    }),
  )
  const stays = [
    { room: '102', name: 'Md. Rakibul Hasan', phone: '01712-345678', from: -1, to: 0, paid: 1200 },
    { room: '201', name: 'Nusrat Jahan', phone: '01819-223344', from: 0, to: 2, paid: 2000 },
    { room: '203', name: 'Tanvir Ahmed', phone: '01911-556677', from: -2, to: 1, paid: 5000 },
    { room: '304', name: 'Farzana Akter', phone: '01615-889900', from: 0, to: 1, paid: 3500 },
  ]
  return {
    floors,
    categories,
    rooms,
    settings: {
      name: 'Royal Nest',
      logo: '',
      address: 'Road 11, Banani, Dhaka 1213',
      phone: '01700-000000',
      checkInTime: '12:00',
      checkOutTime: '11:00',
      vat: 15,
      footer:
        'A valid NID or passport is required. Guests are responsible for damage to hotel property.',
      email: 'info@royalnest.example',
      bin: '',
      bkash: '',
      nagad: '',
      bank: '',
      receiptNote: 'Thank you for staying with us.',
      signatures: true,
      earlyFee: 50,
      lateFee: 50,
      deposit: 0,
      onlineBooking: true,
    },
    reservations: [
      {
        id: 'v1',
        roomId: '303',
        name: 'Sadia Islam',
        phone: '01722-110022',
        checkIn: day(),
        checkOut: day(2),
        source: 'Facebook',
        status: 'Confirmed',
        advance: 1000,
      },
      {
        id: 'v2',
        roomId: '201',
        name: 'Imran Kabir',
        phone: '01833-445566',
        checkIn: day(3),
        checkOut: day(5),
        source: 'Phone',
        status: 'Confirmed',
      },
      {
        id: 'v3',
        roomId: '105',
        name: 'Rafiq Uddin',
        phone: '01555-778899',
        checkIn: day(4),
        checkOut: day(6),
        source: 'Website',
        status: 'Tentative',
      },
    ],
    guests: stays.map((s, i) => ({
      id: `g${i}`,
      name: s.name,
      phone: s.phone,
      nid: `19902691${i}45678`,
    })),
    bookings: stays.map((s, i) => ({
      id: `b${i}`,
      roomId: s.room,
      guestId: `g${i}`,
      checkIn: day(s.from),
      checkOut: day(s.to),
      rate: rooms.find(r => r.id === s.room)!.rate,
      status: 'ACTIVE',
    })),
    folio: [
      {
        id: 'f1',
        bookingId: 'b2',
        description: 'Dinner (kacchi, 2 plates)',
        amount: 700,
        date: day(-1),
      },
    ],
    payments: stays.map((s, i) => ({
      id: `p${i}`,
      bookingId: `b${i}`,
      amount: s.paid,
      method: i % 2 ? 'bKash' : 'Cash',
      date: day(s.from),
    })),
    expenses: [{ id: 'e1', category: 'Laundry', amount: 850, date: day() }],
    tickets: [{ id: 't1', roomId: '205', issue: 'AC not cooling', status: 'OPEN', date: day(-1) }],
    lostFound: [
      { id: 'l1', roomId: '104', item: 'Phone charger', foundOn: day(), returned: false },
    ],
    shifts: [
      {
        id: 's1',
        staff: 'Sabbir',
        role: 'Receptionist',
        start: `${day()}T08:00`,
        openingCash: 5000,
      },
    ],
    audit: [],
    staff: [],
    passwords: {},
  }
}
