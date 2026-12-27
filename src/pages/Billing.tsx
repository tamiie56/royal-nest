import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import Modal from '../components/Modal'
import { useHotel } from '../context/HotelContext'
import { day } from '../data/mock'
import type { Discount, PayMethod } from '../types'

const methods: PayMethod[] = ['Cash', 'bKash', 'Nagad', 'Card', 'Bank']
const read = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
  e.currentTarget.reset()
  return v
}

export default function Billing() {
  const h = useHotel()
  const { id } = useParams()
  const go = useNavigate()
  const [early, setEarly] = useState(false)
  const [discounting, setDiscounting] = useState(false)
  const [credit, setCredit] = useState(false)
  const [company, setCompany] = useState('')
  if (h.role === 'Housekeeping') return <Navigate to="/" replace />
  const admin = h.role !== 'Receptionist'
  const num = (roomId: string) => h.rooms.find(r => r.id === roomId)?.number ?? roomId
  const name = (guestId: string) => h.guests.find(g => g.id === guestId)?.name
  const b = h.bookings.find(x => x.id === id)

  const list = (
    <div className="space-y-2">
      <h1 className="font-brand text-3xl text-navy">Billing</h1>
      {h.bookings
        .filter(x => x.status === 'ACTIVE' || h.balance(x).due !== 0)
        .map(x => (
          <Link
            key={x.id}
            to={`/billing/${x.id}`}
            className="flex justify-between rounded-lg bg-white p-3 text-sm"
          >
            <span>
              Room {num(x.roomId)}, {name(x.guestId)}
              {x.status !== 'ACTIVE' && ` (checked out${x.credit ? `, credit: ${x.credit}` : ''})`}
            </span>
            <b>Due ৳{h.balance(x).due}</b>
          </Link>
        ))}
    </div>
  )
  if (!b) return list

  // Closing the folio also clears its unsaved choices, so they never carry over to another room
  const close = () => {
    setEarly(false)
    setDiscounting(false)
    setCredit(false)
    setCompany('')
    go('/billing')
  }

  const active = b.status === 'ACTIVE'
  const view = active && early ? { ...b, billTo: day() } : b
  const bill = h.balance(view)
  const row = (label: string, amount: number, strong = false, remove?: () => void) => (
    <p className={`flex justify-between ${strong ? 'font-extrabold' : ''}`}>
      <span>
        {label}
        {remove && active && admin && (
          <button
            className="ml-2 text-xs text-red-600 underline"
            onClick={() => confirm(`Remove ${label}, ৳${amount}?`) && remove()}
          >
            Remove
          </button>
        )}
      </span>
      <span>৳{amount}</span>
    </p>
  )

  return (
    <>
      {list}
      <Modal wide title={`Folio, room ${num(b.roomId)}`} onClose={close}>
        <div className="space-y-3 text-sm">
          <p>
            {name(b.guestId)}, {b.checkIn} to {b.billTo ?? b.checkOut}
          </p>
          {active && b.checkOut > day() && (
            <label className="flex gap-2">
              <input type="checkbox" checked={early} onChange={e => setEarly(e.target.checked)} />
              Early departure: bill only up to today
            </label>
          )}
          <div className="space-y-1 rounded-lg bg-white p-4">
            {row(`Room rent, ${bill.nights} night${bill.nights > 1 ? 's' : ''}`, bill.stay)}
            {h.folio
              .filter(f => f.bookingId === b.id)
              .map(f => (
                <div key={f.id}>
                  {row(f.description, f.amount, false, () => h.removeEntry('folio', f.id))}
                </div>
              ))}
            {bill.discount > 0 && row(`Discount (${b.discount!.reason})`, -bill.discount)}
            {row(`VAT ${bill.vatRate}% ${b.vatExclusive ? 'added' : 'included'}`, bill.vat)}
            {row('Total', bill.total, true)}
            {h.payments
              .filter(p => p.bookingId === b.id)
              .map(p => (
                <div key={p.id}>
                  {row(`Paid by ${p.method}, ${p.date}`, p.amount, false, () =>
                    h.removeEntry('payments', p.id),
                  )}
                </div>
              ))}
            {row(bill.due < 0 ? 'Refund to guest' : 'Due balance', Math.abs(bill.due), true)}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="underline" to={`/print/invoice/${b.id}`}>
              A4 invoice
            </Link>
            <Link className="underline" to={`/print/receipt/${b.id}`}>
              80mm receipt
            </Link>
            {active && (
              <>
                <label className="flex gap-1">
                  <input
                    type="checkbox"
                    checked={!!b.vatExclusive}
                    onChange={e => h.setBill(b, { vatExclusive: e.target.checked })}
                  />
                  VAT exclusive
                </label>
                {admin && (
                  <button className="underline" onClick={() => setDiscounting(true)}>
                    Discount
                  </button>
                )}
                {admin && b.discount && (
                  <button
                    className="underline"
                    onClick={() => h.setBill(b, { discount: undefined })}
                  >
                    Remove discount
                  </button>
                )}
              </>
            )}
          </div>
          {active && (
            <form
              className="flex flex-wrap gap-2"
              onSubmit={e => {
                const v = read(e)
                h.addCharge(b.id, v.note ? `${v.type}: ${v.note}` : v.type, Number(v.amount))
              }}
            >
              <select name="type" aria-label="Charge type" className="input !w-auto">
                {['Food/Room service', 'Laundry', 'Mini-bar', 'Extra bed', 'Damage/Penalty'].map(
                  x => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
              <input name="note" placeholder="Note" className="input !w-40" />
              <input
                name="amount"
                type="number"
                min="1"
                required
                placeholder="Amount ৳"
                className="input !w-28"
              />
              <button className="btn">Add charge</button>
            </form>
          )}
          <form
            className="space-y-2 rounded-lg bg-white p-4"
            onSubmit={e => {
              const v = read(e)
              methods.forEach(m => Number(v[m]) > 0 && h.addPayment(b.id, Number(v[m]), m))
            }}
          >
            <p className="font-semibold">Record payment (fill one or more to split)</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {methods.map(m => (
                <label key={m}>
                  {m}
                  <input name={m} type="number" min="0" className="input" />
                </label>
              ))}
            </div>
            <button className="btn">Record payment</button>
          </form>
          {active && (
            <div className="space-y-2 rounded-lg border-2 border-brass bg-white p-4">
              {!!b.deposit && (
                <p>Refund the ৳{b.deposit} security deposit, or adjust any damage from it.</p>
              )}
              {bill.due > 0 && (
                <p className="font-semibold text-red-600">৳{bill.due} is still due.</p>
              )}
              {bill.due > 0 && admin && (
                <label className="flex gap-2">
                  <input
                    type="checkbox"
                    checked={credit}
                    onChange={e => setCredit(e.target.checked)}
                  />
                  Allow as corporate credit / due
                </label>
              )}
              {bill.due > 0 && credit && (
                <input
                  className="input"
                  placeholder="Company or person responsible"
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                />
              )}
              <button
                className="btn !bg-red-600"
                disabled={bill.due > 0 && !(admin && credit && company.trim())}
                onClick={() =>
                  confirm(`Check out room ${num(b.roomId)}?`) &&
                  h.checkOut(b, early, bill.due > 0 ? company.trim() : '')
                }
              >
                Check out
              </button>
            </div>
          )}
          {discounting && (
            <Modal title="Discount" onClose={() => setDiscounting(false)}>
              <form
                className="space-y-2"
                onSubmit={e => {
                  const v = read(e)
                  if (!v.reason.trim()) return
                  h.setBill(b, {
                    discount: {
                      type: v.type as Discount['type'],
                      value: Number(v.value),
                      reason: v.reason.trim(),
                    },
                  })
                  setDiscounting(false)
                }}
              >
                <select name="type" aria-label="Discount type" className="input">
                  <option value="fixed">Fixed amount (৳)</option>
                  <option value="percent">Percent (%)</option>
                </select>
                <input
                  name="value"
                  type="number"
                  min="1"
                  required
                  placeholder="Value"
                  className="input"
                />
                <input name="reason" required placeholder="Reason" className="input" />
                <button className="btn w-full">Apply discount</button>
              </form>
            </Modal>
          )}
        </div>
      </Modal>
    </>
  )
}
