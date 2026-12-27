import { useState, type FormEvent } from 'react'
import Modal from './Modal'
import { useHotel } from '../context/HotelContext'
import { day } from '../data/mock'
import type { PayMethod, Reservation, ResStatus, Source } from '../types'

export const nextDay = (d: string) => new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10)

export default function ReservationModal({
  roomId,
  date = day(),
  edit,
  onClose,
}: {
  roomId?: string
  date?: string
  edit?: Reservation
  onClose: () => void
}) {
  const h = useHotel()
  const [error, setError] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    const data = {
      roomId: v.roomId,
      name: v.name.trim(),
      phone: v.phone.trim(),
      checkIn: v.checkIn,
      checkOut: v.checkOut,
      source: v.source as Source,
      status: v.status as ResStatus,
      advance: Number(v.advance),
      method: v.method as PayMethod,
    }
    const err = edit
      ? h.updateReservation({
          ...edit,
          roomId: data.roomId,
          name: data.name,
          phone: data.phone,
          checkIn: data.checkIn,
          checkOut: data.checkOut,
          source: data.source,
        })
      : h.addReservation(data)
    setError(err)
    if (!err) onClose()
  }
  return (
    <Modal title={edit ? 'Edit reservation' : 'New reservation'} onClose={onClose}>
      <form className="space-y-2" onSubmit={submit}>
        <select
          name="roomId"
          aria-label="Room"
          defaultValue={edit?.roomId ?? roomId}
          className="input"
        >
          {h.rooms.map(r => (
            <option key={r.id} value={r.id}>
              {r.number}, {r.category}
            </option>
          ))}
        </select>
        <input
          name="name"
          defaultValue={edit?.name}
          required
          placeholder="Guest name"
          className="input"
        />
        <input
          name="phone"
          defaultValue={edit?.phone}
          required
          placeholder="Phone"
          className="input"
        />
        <label className="block text-xs">
          Check-in
          <input
            name="checkIn"
            type="date"
            required
            min={edit ? undefined : day()}
            defaultValue={edit?.checkIn ?? date}
            className="input"
          />
        </label>
        <label className="block text-xs">
          Check-out
          <input
            name="checkOut"
            type="date"
            required
            min={edit ? undefined : nextDay(day())}
            defaultValue={edit?.checkOut ?? nextDay(date)}
            className="input"
          />
        </label>
        <select
          name="source"
          aria-label="Source"
          defaultValue={edit?.source ?? 'Phone'}
          className="input"
        >
          {['Walk-in', 'Phone', 'Facebook', 'Website', 'OTA'].map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {!edit && (
          <>
            <select name="status" aria-label="Status" className="input">
              <option>Confirmed</option>
              <option>Tentative</option>
            </select>
            <label className="block text-xs">
              Advance (৳)
              <input name="advance" type="number" min="0" defaultValue="0" className="input" />
            </label>
            <select name="method" aria-label="Advance paid by" className="input">
              {['Cash', 'bKash', 'Nagad', 'Card', 'Bank'].map(m => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn w-full">Save reservation</button>
      </form>
    </Modal>
  )
}
