import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useHotel } from '../context/HotelContext'
import { day } from '../data/mock'

export default function Reports() {
  const h = useHotel()
  const [from, setFrom] = useState(day().slice(0, 8) + '01')
  const [to, setTo] = useState(day())
  if (h.role !== 'Owner' && h.role !== 'Manager') return <Navigate to="/" replace />
  const inRange = (d?: string) => !!d && d >= from && d <= to
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
  const bills = h.bookings.filter(b => inRange(b.checkedOutOn)).map(h.balance)
  const revenue = sum(bills.map(b => b.total - b.vat))
  const expenses = sum(h.expenses.filter(x => inRange(x.date)).map(x => x.amount))
  const cards: [string, number][] = [
    ['Total revenue (without VAT)', revenue],
    ['Room rent', sum(bills.map(b => b.stay))],
    ['Add-ons', sum(bills.map(b => b.extras))],
    ['Discounts', sum(bills.map(b => b.discount))],
    ['VAT', sum(bills.map(b => b.vat))],
    ['Total expenses', expenses],
    ['Net profit', revenue - expenses],
    ...['Cash', 'bKash', 'Nagad', 'Card', 'Bank'].map(
      m =>
        [
          `Collected by ${m}`,
          sum(h.payments.filter(p => p.method === m && inRange(p.date)).map(p => p.amount)),
        ] as [string, number],
    ),
  ]
  const download = () => {
    const url = URL.createObjectURL(
      new Blob(
        [
          '\ufeff' +
            [['Item', 'Amount'], ['From', from], ['To', to], ...cards]
              .map(r => r.join(','))
              .join('\r\n'),
        ],
        { type: 'text/csv' },
      ),
    )
    Object.assign(document.createElement('a'), {
      href: url,
      download: `report-${from}-to-${to}.csv`,
    }).click()
    URL.revokeObjectURL(url)
  }
  const collected = cards.filter(c => c[0].startsWith('Collected'))
  const top = Math.max(1, ...collected.map(c => c[1]))
  return (
    <div className="space-y-3 text-sm">
      <h1 className="font-brand text-3xl text-navy">Reports</h1>
      <div className="flex flex-wrap gap-2">
        <input
          type="date"
          aria-label="From"
          className="input !w-auto"
          value={from}
          onChange={e => setFrom(e.target.value)}
        />
        <input
          type="date"
          aria-label="To"
          className="input !w-auto"
          value={to}
          onChange={e => setTo(e.target.value)}
        />
        <button className="btn print:hidden" onClick={() => window.print()}>
          Print
        </button>
        <button className="btn print:hidden" onClick={download}>
          Export CSV
        </button>
      </div>
      <p className="text-slate-500">
        Revenue counts stays checked out in this period. Collections count payments received in it.
      </p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map(([label, v]) => (
          <div key={label} className="rounded-lg border-l-4 border-brass bg-white p-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="text-xl font-extrabold text-navy">৳{v.toLocaleString('en-IN')}</p>
          </div>
        ))}
      </div>
      <div className="space-y-2 rounded-lg bg-white p-4">
        <h2 className="font-brand">Collections by method</h2>
        {collected.map(([label, v]) => (
          <div key={label} className="flex items-center gap-3">
            <span className="w-20">{label.replace('Collected by ', '')}</span>
            <span className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
              <span
                className="block h-full rounded-full bg-[#005bd3]"
                style={{ width: `${Math.max(0, (v / top) * 100)}%` }}
              />
            </span>
            <b className="w-20 text-right">৳{v}</b>
          </div>
        ))}
      </div>
      {h.role === 'Owner' && (
        <>
          <h2 className="font-brand text-xl">Audit log</h2>
          <div className="max-h-96 overflow-auto rounded-lg bg-white">
            <table className="w-full text-left">
              <tbody>
                {h.audit
                  .filter(a => a.action)
                  .map(a => (
                    <tr key={a.id} className="border-b">
                      <td className="p-2">{new Date(a.at).toLocaleString()}</td>
                      <td className="p-2">{a.role}</td>
                      <td className="p-2">{a.action}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
