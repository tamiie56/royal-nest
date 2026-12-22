import { Navigate } from 'react-router-dom'
import { useHotel } from '../context/HotelContext'
import { day } from '../data/mock'

const head = ['Room', 'Name', "Father's name", 'Address', 'Phone', 'NID / Passport', 'Check-in']

export default function Register() {
  const h = useHotel()
  if (h.role === 'Housekeeping') return <Navigate to="/" replace />
  const rows = h.bookings.filter(b => b.status === 'ACTIVE').flatMap(b => {
    const g = h.guests.find(x => x.id === b.guestId)
    const room = h.rooms.find(r => r.id === b.roomId)?.number ?? b.roomId
    return [
      [room, g?.name ?? '', g?.fatherName ?? '', g?.address ?? '', g?.phone ?? '', (g?.foreign ? g.passport : g?.nid) ?? '', b.checkIn],
      ...(b.extraGuests ?? []).map(x => [room, x.name, '', '', '', x.nid, b.checkIn]),
    ]
  })
  const download = () => {
    // Quote every cell and neutralise values a spreadsheet would run as formulas
    const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`
    const url = URL.createObjectURL(new Blob(['\ufeff' + [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `guest-register-${day()}.csv` })
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div className="space-y-3">
      <style>{'@page { size: A4 landscape; margin: 10mm }'}</style>
      <h1 className="font-brand text-3xl text-navy">{h.settings.name} guest register, {day()}</h1>
      <div className="flex gap-2 print:hidden"><button className="btn" onClick={() => window.print()}>Print</button><button className="btn" onClick={download}>Export CSV</button></div>
      <div className="overflow-x-auto bg-white">
        <table className="w-full border text-left text-xs">
          <thead><tr>{head.map(x => <th key={x} className="border p-2">{x}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className="border p-2">{v}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  )
}
