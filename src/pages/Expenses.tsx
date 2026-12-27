import { Navigate } from 'react-router-dom'
import { uid, useHotel } from '../context/HotelContext'
import { day } from '../data/mock'
import type { PayMethod } from '../types'

export default function Expenses() {
  const h = useHotel()
  if (h.role === 'Housekeeping') return <Navigate to="/" replace />
  return (
    <div className="space-y-3 text-sm">
      <h1 className="font-brand text-3xl text-navy">Expenses</h1>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={e => {
          e.preventDefault()
          const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
          e.currentTarget.reset()
          h.commit(`Expense ${v.category} ৳${v.amount}`, d => ({
            expenses: [
              {
                id: uid(),
                category: v.category,
                amount: Number(v.amount),
                date: v.date,
                note: v.note,
                method: v.method as PayMethod,
                at: new Date().toISOString(),
              },
              ...d.expenses,
            ],
          }))
        }}
      >
        <select name="category" aria-label="Category" className="input !w-auto">
          {[
            'Electricity',
            'Water',
            'Gas',
            'Generator',
            'Staff Food',
            'Salary',
            'Repair',
            'Laundry',
          ].map(x => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <input
          name="amount"
          type="number"
          min="1"
          required
          placeholder="Amount ৳"
          className="input !w-28"
        />
        <select name="method" aria-label="Paid by" className="input !w-auto">
          {['Cash', 'bKash', 'Nagad', 'Card', 'Bank'].map(x => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <input
          name="date"
          type="date"
          required
          defaultValue={day()}
          max={day()}
          className="input !w-auto"
        />
        <input name="note" placeholder="Note" className="input !w-48" />
        <button className="btn">Add expense</button>
      </form>
      {[...h.expenses]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map(x => (
          <div key={x.id} className="flex gap-3 rounded-lg bg-white p-3">
            <span className="mr-auto">
              {x.date}, {x.category}, {x.method ?? 'Cash'} {x.note}
            </span>
            <b>৳{x.amount}</b>
            {h.role !== 'Receptionist' && (
              <button
                className="text-red-600 underline"
                onClick={() =>
                  confirm('Delete this expense?') &&
                  h.commit(`Deleted expense ${x.category} ৳${x.amount}`, d => ({
                    expenses: d.expenses.filter(y => y.id !== x.id),
                  }))
                }
              >
                Delete
              </button>
            )}
          </div>
        ))}
    </div>
  )
}
