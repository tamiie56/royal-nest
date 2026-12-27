import { isWeekend } from '../context/HotelContext'
import { nextDay } from '../components/ReservationModal'
import type { Category, Reservation, Room, Settings } from '../types'

// The page is drawn on a canvas, so Bangla names and ৳ print correctly, then wrapped in a one-image PDF
export function downloadInvoice(
  r: Reservation,
  data: { settings: Settings; rooms: Room[]; categories: Category[] },
) {
  const s = data.settings
  const room = data.rooms.find(x => x.id === r.roomId)
  const cat = data.categories.find(c => c.name === room?.category)
  let total = 0,
    nights = 0
  for (let d = r.checkIn; d < r.checkOut; d = nextDay(d), nights++)
    total += (isWeekend(d) ? cat?.weekendPrice : cat?.price) ?? room?.rate ?? 0

  const canvas = Object.assign(document.createElement('canvas'), { width: 1240, height: 1754 })
  const c = canvas.getContext('2d')!
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 1240, 1754)
  c.fillStyle = '#111'
  let y = 130
  const text = (value: string, size = 26, bold = false, right = '') => {
    c.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`
    c.textAlign = 'left'
    c.fillText(value, 100, y, right ? 760 : 1040)
    if (right) {
      c.textAlign = 'right'
      c.fillText(right, 1140, y)
    }
    y += size * 1.8
  }
  const line = () => {
    c.fillRect(100, y - 20, 1040, 2)
    y += 30
  }

  text(s.name, 52, true)
  text([s.address, s.phone, s.email].filter(Boolean).join(', '), 22)
  if (s.bin) text(`BIN: ${s.bin}`, 22)
  line()
  text('Booking invoice', 36, true)
  text(`Reference: ${r.id.toUpperCase()}`)
  text(`Status: ${r.status}`)
  text(`Guest: ${r.name}`)
  text(`Phone: ${r.phone}`)
  text(`Room type: ${room?.category ?? ''}`)
  text(`Stay: ${r.checkIn} to ${r.checkOut} (${nights} night${nights > 1 ? 's' : ''})`)
  line()
  text('Estimated room rent', 28, false, `৳${total}`)
  text(`VAT ${s.vat}% (included)`, 28, false, `৳${Math.round((total * s.vat) / (100 + s.vat))}`)
  text('Total', 32, true, `৳${total}`)
  text(`Advance${r.method ? ` by ${r.method}` : ''}`, 28, false, `৳${r.advance ?? 0}`)
  text('Due at the hotel', 32, true, `৳${total - (r.advance ?? 0)}`)
  line()
  if (r.source === 'Website' && r.advance) text('Test payment only. No money was taken.', 22)
  text(`Check-in ${s.checkInTime}, check-out ${s.checkOutTime}.`, 22)
  text(s.footer, 22)

  const jpeg = Uint8Array.from(atob(canvas.toDataURL('image/jpeg', 0.92).split(',')[1]), ch =>
    ch.charCodeAt(0),
  )
  const draw = 'q 595 0 0 842 0 0 cm /I Do Q'
  const objects: (string | Uint8Array)[][] = [
    ['<</Type/Catalog/Pages 2 0 R>>'],
    ['<</Type/Pages/Kids[3 0 R]/Count 1>>'],
    [
      '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>',
    ],
    [
      `<</Type/XObject/Subtype/Image/Width 1240/Height 1754/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpeg.length}>>stream\n`,
      jpeg,
      '\nendstream',
    ],
    [`<</Length ${draw.length}>>stream\n${draw}\nendstream`],
  ]
  const parts: Uint8Array[] = []
  const offsets: number[] = []
  let size = 0
  const add = (p: string | Uint8Array) => {
    const bytes = typeof p === 'string' ? new TextEncoder().encode(p) : p
    parts.push(bytes)
    size += bytes.length
  }
  add('%PDF-1.4\n')
  objects.forEach((body, i) => {
    offsets.push(size)
    add(`${i + 1} 0 obj\n`)
    body.forEach(add)
    add('\nendobj\n')
  })
  const xref = size
  add(
    `xref\n0 6\n0000000000 65535 f \n${offsets.map(o => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`,
  )

  const url = URL.createObjectURL(new Blob(parts as BlobPart[], { type: 'application/pdf' }))
  Object.assign(document.createElement('a'), { href: url, download: `invoice-${r.id}.pdf` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
