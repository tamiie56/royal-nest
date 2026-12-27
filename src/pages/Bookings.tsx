import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import Modal from '../components/Modal'
import { downloadInvoice } from '../site/invoicePdf'
import ReservationModal from '../components/ReservationModal'
import { useHotel } from '../context/HotelContext'
import { day } from '../data/mock'

export default function Bookings() {
  const h = useHotel()
  const go = useNavigate()
  const [status, setStatus] = useState('')
  const [source, setSource] = useState('')
  const [adding, setAdding] = useState(false)
  const [editId, setEditId] = useState('')
  const [cancelId, setCancelId] = useState('')
  const [refund, setRefund] = useState('0')
  const [note, setNote] = useState('')
  if (h.role === 'Housekeeping') return <Navigate to="/" replace />
  const list = h.reservations
    .filter(r => (!status || r.status === status) && (!source || r.source === source))
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
  const target = h.reservations.find(r => r.id === cancelId)
  const filter = (label: string, value: string, set: (v: string) => void, options: string[]) => (
    <select
      aria-label={label}
      className="input !w-auto"
      value={value}
      onChange={e => set(e.target.value)}
    >
      <option value="">All {label}</option>
      {options.map(o => (
        <option key={o}>{o}</option>
      ))}
    </select>
  )

  return (
    <div className="space-y-3">
      <div className="flex justify-between">
        <h1 className="font-brand text-3xl text-navy">Reservations</h1>
        <button className="btn" onClick={() => setAdding(true)}>
          New reservation
        </button>
      </div>
      <div className="flex gap-2">
        {filter('statuses', status, setStatus, ['Tentative', 'Confirmed', 'Cancelled', 'No-Show'])}
        {filter('sources', source, setSource, ['Walk-in', 'Phone', 'Facebook', 'Website', 'OTA'])}
      </div>
      {!list.length && (
        <p className="text-sm text-slate-500">No reservations match these filters.</p>
      )}
      {list.map(r => {
        const open = r.status === 'Confirmed' || r.status === 'Tentative'
        return (
          <div
            key={r.id}
            className="actions flex flex-wrap items-center gap-3 rounded-lg bg-white p-3 text-sm"
          >
            <div className="mr-auto">
              <p className="font-semibold">
                {r.name}, room {h.rooms.find(x => x.id === r.roomId)?.number}{' '}
                <span className="ml-2 rounded bg-slate-800 px-2 text-xs text-white">
                  {r.status}
                </span>
              </p>
              <p className="text-slate-500">
                {r.checkIn} to {r.checkOut}, {r.source}, {r.phone}. Advance ৳{r.advance ?? 0}
              </p>
              {r.source === 'Website' && (
                <p className="text-slate-500">
                  Ref {r.id}
                  {r.email && `, ${r.email}`}
                  {r.adults ? `, ${r.adults} adults, ${r.children ?? 0} children` : ''}
                  {r.request && `. Request: ${r.request}`}
                </p>
              )}
              {r.status === 'Cancelled' && (
                <p className="text-slate-500">
                  Refund ৳{r.refund ?? 0}. {r.note}
                </p>
              )}
            </div>
            <button className="underline" onClick={() => downloadInvoice(r, h)}>
              Invoice PDF
            </button>
            {open && (
              <>
                {r.status === 'Tentative' && (
                  <button className="btn" onClick={() => h.setResStatus(r.id, 'Confirmed')}>
                    Confirm booking
                  </button>
                )}
                <button className="underline" onClick={() => setEditId(r.id)}>
                  Edit
                </button>
                {r.checkIn <= day() && r.checkOut > day() && (
                  <button className="btn" onClick={() => go(`/front-desk/check-in?res=${r.id}`)}>
                    Convert to check-in
                  </button>
                )}
                {r.checkIn <= day() && (
                  <button
                    className="underline"
                    onClick={() =>
                      confirm(`Mark ${r.name} as no-show?`) && h.setResStatus(r.id, 'No-Show')
                    }
                  >
                    Mark no-show
                  </button>
                )}
                <button
                  className="text-red-600 underline"
                  onClick={() => {
                    setRefund(String(r.advance ?? 0))
                    setNote('')
                    setCancelId(r.id)
                  }}
                >
                  Cancel booking
                </button>
              </>
            )}
          </div>
        )
      })}
      {adding && <ReservationModal onClose={() => setAdding(false)} />}
      {editId && (
        <ReservationModal
          edit={h.reservations.find(r => r.id === editId)}
          onClose={() => setEditId('')}
        />
      )}
      {target && (
        <Modal title="Cancel booking" onClose={() => setCancelId('')}>
          <form
            className="space-y-2"
            onSubmit={e => {
              e.preventDefault()
              h.setResStatus(target.id, 'Cancelled', Number(refund), note)
              setCancelId('')
            }}
          >
            <label className="block text-xs">
              Refund amount (advance ৳{target.advance ?? 0})
              <input
                type="number"
                min="0"
                max={target.advance ?? 0}
                required
                className="input"
                value={refund}
                onChange={e => setRefund(e.target.value)}
              />
            </label>
            <input
              placeholder="Refund note (method, reason)"
              className="input"
              value={note}
              onChange={e => setNote(e.target.value)}
            />
            <button className="btn w-full !bg-red-600">Cancel booking</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
