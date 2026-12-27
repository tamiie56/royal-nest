import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { uid, useHotel } from '../context/HotelContext'
import type { Shift } from '../types'

export default function Shifts() {
  const h = useHotel()
  const [staff, setStaff] = useState('')
  const [cash, setCash] = useState('')
  if (h.role === 'Housekeeping') return <Navigate to="/" replace />
  const open = h.shifts.find(s => !s.end)
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
  const totals = (s: Shift) => {
    const during = (at?: string) => !!at && Date.parse(at) >= Date.parse(s.start)
    const received = sum(
      h.payments.filter(p => p.method === 'Cash' && during(p.at)).map(p => p.amount),
    )
    const spent = sum(
      h.expenses.filter(x => x.method === 'Cash' && during(x.at)).map(x => x.amount),
    )
    const held = h.bookings.filter(b => b.depositMethod === 'Cash' && b.deposit)
    const depIn = sum(held.filter(b => during(b.depositAt)).map(b => b.deposit!))
    const depOut = sum(held.filter(b => during(b.outAt)).map(b => b.deposit!))
    return {
      received,
      spent,
      depIn,
      depOut,
      expected: s.openingCash + received - spent + depIn - depOut,
    }
  }
  const t = open && totals(open)
  return (
    <div className="mx-auto max-w-xl space-y-3 text-sm">
      <h1 className="font-brand text-3xl text-navy">Shift handover</h1>
      {open && t ? (
        <div className="space-y-2 rounded-lg bg-white p-4">
          <p className="font-semibold">
            {open.staff}, opened {new Date(open.start).toLocaleString()}
          </p>
          <p>
            Starting cash ৳{open.openingCash}
            <br />
            Cash received ৳{t.received}
            <br />
            Cash expenses ৳{t.spent}
            <br />
            Deposits taken ৳{t.depIn}, refunded ৳{t.depOut}
          </p>
          <p className="font-extrabold">Expected in drawer ৳{t.expected}</p>
          <input
            type="number"
            min="0"
            placeholder="Actual cash handed over ৳"
            className="input"
            value={cash}
            onChange={e => setCash(e.target.value)}
          />
          {cash !== '' && <p>Difference ৳{Number(cash) - t.expected}</p>}
          <button
            className="btn"
            disabled={cash === ''}
            onClick={() => {
              h.commit(
                `Shift closed: ${open.staff}, difference ৳${Number(cash) - t.expected}`,
                d => ({
                  shifts: d.shifts.map(s =>
                    s.id === open.id
                      ? {
                          ...s,
                          end: new Date().toISOString(),
                          expected: t.expected,
                          handedOver: Number(cash),
                        }
                      : s,
                  ),
                }),
              )
              setCash('')
            }}
          >
            Close shift
          </button>
        </div>
      ) : (
        <div className="space-y-2 rounded-lg bg-white p-4">
          <input
            placeholder="Staff name"
            className="input"
            value={staff}
            onChange={e => setStaff(e.target.value)}
          />
          <input
            type="number"
            min="0"
            placeholder="Starting cash ৳"
            className="input"
            value={cash}
            onChange={e => setCash(e.target.value)}
          />
          <button
            className="btn"
            disabled={!staff.trim() || cash === ''}
            onClick={() => {
              h.commit(`Shift opened: ${staff}`, d => ({
                shifts: [
                  {
                    id: uid(),
                    staff: staff.trim(),
                    role: h.role,
                    start: new Date().toISOString(),
                    openingCash: Number(cash),
                  },
                  ...d.shifts,
                ],
              }))
              setCash('')
            }}
          >
            Open shift
          </button>
        </div>
      )}
      {h.shifts
        .filter(s => s.end)
        .map(s => (
          <p key={s.id} className="rounded-lg bg-white p-3">
            {s.staff}, {new Date(s.end!).toLocaleString()}: expected ৳{s.expected}, handed over ৳
            {s.handedOver}
          </p>
        ))}
    </div>
  )
}
