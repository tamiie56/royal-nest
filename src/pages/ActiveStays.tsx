import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Modal from '../components/Modal'
import { useHotel } from '../context/HotelContext'
import { day } from '../data/mock'

export default function ActiveStays() {
  const h = useHotel()
  const [modal, setModal] = useState<{ kind: 'transfer' | 'extend'; id: string } | null>(null)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  if (h.role === 'Housekeeping') return <Navigate to="/" replace />
  const active = h.bookings.filter(b => b.status === 'ACTIVE')
  const num = (id: string) => h.rooms.find(r => r.id === id)?.number ?? id
  const target = active.find(b => b.id === modal?.id)
  const open = (kind: 'transfer' | 'extend', id: string) => {
    setValue('')
    setError('')
    setModal({ kind, id })
  }

  return (
    <div className="space-y-3">
      <h1 className="font-brand text-3xl text-navy">Active stays</h1>
      {!active.length && <p className="text-sm text-slate-500">No one is checked in.</p>}
      <div className="grid gap-3 xl:grid-cols-2">
        {active.map(b => {
          const bill = h.balance(b)
          return (
            <div key={b.id} className="space-y-2 rounded-lg bg-white p-4 text-sm">
              <p className="font-semibold">
                Room {num(b.roomId)}, {h.guests.find(g => g.id === b.guestId)?.name}
                {b.groupId && (
                  <span className="ml-2 rounded bg-amber-700 px-2 text-xs text-white">
                    Group {b.groupId.slice(0, 4)}
                  </span>
                )}
              </p>
              <p className="text-slate-500">
                {b.checkIn} to {b.checkOut}, {b.source ?? 'Walk-in'}. Due ৳{bill.due}, deposit ৳
                {b.deposit ?? 0}
                {!!b.extraGuests?.length && `. With ${b.extraGuests.map(x => x.name).join(', ')}`}
              </p>
              <div className="flex flex-wrap gap-2">
                <Link className="btn" to={`/billing/${b.id}`}>
                  Folio and check-out
                </Link>
                <button className="btn" onClick={() => open('transfer', b.id)}>
                  Room transfer
                </button>
                <button className="btn" onClick={() => open('extend', b.id)}>
                  Extend stay
                </button>
                {(
                  [
                    ['Early check-in fee', h.settings.earlyFee],
                    ['Late check-out fee', h.settings.lateFee],
                  ] as const
                ).map(([label, percent]) => {
                  const fee = Math.round((b.rate * percent) / 100)
                  return (
                    fee > 0 && (
                      <button
                        key={label}
                        className="btn !bg-brass !text-navy"
                        disabled={h.folio.some(
                          f => f.bookingId === b.id && f.description === label,
                        )}
                        onClick={() =>
                          confirm(`Add ${label.toLowerCase()} of ৳${fee}?`) &&
                          h.addCharge(b.id, label, fee)
                        }
                      >
                        {label} ৳{fee}
                      </button>
                    )
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
      {modal && target && (
        <Modal
          title={
            modal.kind === 'transfer'
              ? `Transfer room ${num(target.roomId)}`
              : `Extend room ${num(target.roomId)}`
          }
          onClose={() => setModal(null)}
        >
          {modal.kind === 'transfer' ? (
            <>
              <select
                aria-label="New room"
                className="input"
                value={value}
                onChange={e => setValue(e.target.value)}
              >
                <option value="">Choose an available room</option>
                {h.rooms
                  .filter(
                    r => r.status === 'AVAILABLE' && !h.conflict(r.id, day(), target.checkOut),
                  )
                  .map(r => (
                    <option key={r.id} value={r.id}>
                      {r.number}, {r.category}
                    </option>
                  ))}
              </select>
              <p className="text-xs text-slate-500">
                The agreed nightly rate stays the same. The old room is marked dirty.
              </p>
            </>
          ) : (
            <label className="block text-sm">
              New check-out date
              <input
                type="date"
                min={target.checkOut}
                className="input"
                value={value}
                onChange={e => setValue(e.target.value)}
              />
            </label>
          )}
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            className="btn w-full"
            disabled={!value}
            onClick={() => {
              const err =
                modal.kind === 'transfer' ? h.transfer(target, value) : h.extend(target, value)
              setError(err)
              if (!err) setModal(null)
            }}
          >
            {modal.kind === 'transfer' ? 'Transfer room' : 'Extend stay'}
          </button>
        </Modal>
      )}
    </div>
  )
}
