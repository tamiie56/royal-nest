import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useHotel } from '../context/HotelContext'

export default function PrintBill() {
  const h = useHotel()
  const go = useNavigate()
  const { format, id } = useParams()
  const b = h.bookings.find(x => x.id === id)
  if (h.role === 'Housekeeping' || !b) return <Navigate to="/" replace />
  const slip = format === 'receipt'
  const bill = h.balance(b)
  const guest = h.guests.find(g => g.id === b.guestId)
  const lines: [string, number][] = [
    [`Room rent (${bill.nights} night${bill.nights > 1 ? 's' : ''})`, bill.stay],
    ...h.folio
      .filter(f => f.bookingId === b.id)
      .map(f => [f.description, f.amount] as [string, number]),
    ...(bill.discount ? [['Discount', -bill.discount] as [string, number]] : []),
    [`VAT ${bill.vatRate}% ${b.vatExclusive ? '' : '(included)'}`, bill.vat],
    ['Total', bill.total],
    ['Paid', bill.paid],
    ['Due', bill.due],
  ]
  return (
    <div className="min-h-screen bg-white text-black">
      <style>{`@page { ${slip ? 'margin: 0' : 'size: A4; margin: 15mm'} }`}</style>
      <div className="flex gap-3 p-3 print:hidden">
        <button className="btn" onClick={() => go(-1)}>
          Back
        </button>
        <button className="btn" onClick={() => window.print()}>
          Print
        </button>
      </div>
      <div
        className={
          slip ? 'w-[72mm] p-1 text-[11px]' : 'mx-auto max-w-[180mm] p-4 text-sm print:p-0'
        }
      >
        <h1 className={`font-brand ${slip ? 'text-center text-lg' : 'text-3xl'}`}>
          {h.settings.logo && (
            <img src={h.settings.logo} alt="" className={`h-10 ${slip ? 'mx-auto' : 'mb-1'}`} />
          )}
          {h.settings.name}
        </h1>
        <p className={slip ? 'text-center' : ''}>
          {h.settings.address} {h.settings.phone} {h.settings.email}
        </p>
        {h.settings.bin && <p className={slip ? 'text-center' : ''}>BIN: {h.settings.bin}</p>}
        <p className={slip ? 'text-center' : ''}>
          {b.status === 'ACTIVE' ? 'Provisional bill' : slip ? 'Receipt' : 'Invoice'} no. INV-
          {String(h.bookings.indexOf(b) + 1).padStart(4, '0')}
        </p>
        <p className="my-3 border-y border-black py-1">
          {guest?.name}, {guest?.phone}
          <br />
          Room {h.rooms.find(r => r.id === b.roomId)?.number}, {b.checkIn} to{' '}
          {b.billTo ?? b.checkOut}
        </p>
        <table className="w-full">
          <tbody>
            {lines.map(([label, amount], i) => (
              <tr
                key={i}
                className={
                  label === 'Total' || label === 'Due' ? 'border-t border-black font-bold' : ''
                }
              >
                <td className="py-0.5">{label}</td>
                <td className="text-right">৳{amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {b.credit && <p className="mt-2">Due on credit: {b.credit}</p>}
        {(
          [
            ['bKash', h.settings.bkash],
            ['Nagad', h.settings.nagad],
            ['Bank', h.settings.bank],
          ] as const
        )
          .filter(x => x[1])
          .map(([k, v]) => (
            <p key={k} className="mt-1">
              {k}: {v}
            </p>
          ))}
        {slip ? (
          <p className="mt-3 text-center">{h.settings.receiptNote}</p>
        ) : (
          <>
            <p className="mt-8 whitespace-pre-line text-xs">
              Check-in {h.settings.checkInTime}, check-out {h.settings.checkOutTime}.{'\n'}
              {h.settings.footer}
            </p>
            {h.settings.signatures && (
              <div className="mt-16 flex justify-between">
                <span className="border-t border-black px-6">Guest signature</span>
                <span className="border-t border-black px-6">Authorised signature</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
