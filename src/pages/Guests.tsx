import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import Modal from '../components/Modal'
import { useHotel } from '../context/HotelContext'
import type { Guest } from '../types'

const blank: Guest = { id: '', name: '', phone: '', nid: '' }
const photos = [
  ['photo', 'Guest photo'],
  ['nidFront', 'NID front'],
  ['nidBack', 'NID back'],
] as const

// Shrinks images before storing, because localStorage holds only a few MB
const readImage = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const k = Math.min(1, 700 / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = img.width * k
        c.height = img.height * k
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
        resolve(c.toDataURL('image/jpeg', 0.7))
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })

export default function Guests() {
  const h = useHotel()
  const [q, setQ] = useState('')
  const [form, setForm] = useState<Guest | null>(null)
  const [historyId, setHistoryId] = useState('')
  const [error, setError] = useState('')
  if (h.role === 'Housekeeping') return <Navigate to="/" replace />
  const admin = h.role !== 'Receptionist'
  const term = q.trim().toLowerCase()
  const list = h.guests.filter(g =>
    [g.name, g.phone, g.nid, g.passport].some(x => x?.toLowerCase().includes(term)),
  )
  const guest = h.guests.find(g => g.id === historyId)
  const stays = h.bookings.filter(b => b.guestId === historyId).reverse()

  const input = (
    key: 'name' | 'fatherName' | 'phone' | 'address' | 'nid' | 'passport' | 'visa' | 'nationality',
    label: string,
    required = false,
  ) => (
    <label className="block text-xs">
      {label}
      <input
        className="input"
        required={required}
        value={form![key] ?? ''}
        onChange={e => setForm(f => ({ ...f!, [key]: e.target.value }))}
      />
    </label>
  )
  const save = (e: FormEvent) => {
    e.preventDefault()
    const err = h.saveGuest(form!)
    setError(err)
    if (!err) setForm(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h1 className="font-brand text-3xl text-navy">Guests</h1>
        <button
          className="btn"
          onClick={() => {
            setError('')
            setForm(blank)
          }}
        >
          Add guest
        </button>
      </div>
      <input
        className="input"
        placeholder="Search by name, phone, NID or passport"
        value={q}
        onChange={e => setQ(e.target.value)}
      />
      {!list.length && <p className="text-sm text-slate-500">No guest matches this search.</p>}
      <ul className="space-y-2">
        {list.map(g => (
          <li
            key={g.id}
            className={`actions flex flex-wrap items-center gap-3 rounded-lg bg-white p-3 text-sm ${g.blacklisted ? 'border-l-4 border-red-600' : ''}`}
          >
            {g.photo ? (
              <img src={g.photo} alt="" className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-brass">
                {g.name[0]}
              </span>
            )}
            <div className="mr-auto">
              <p className="font-semibold">
                {g.name}{' '}
                {g.vip && <span className="rounded bg-brass px-2 text-xs text-navy">VIP</span>}{' '}
                {g.blacklisted && (
                  <span className="rounded bg-red-600 px-2 text-xs text-white">Blacklisted</span>
                )}{' '}
                {g.foreign && (
                  <span className="rounded bg-slate-700 px-2 text-xs text-white">Foreign</span>
                )}
              </p>
              <p className="text-slate-500">
                {g.phone}, {g.foreign ? `Passport ${g.passport}` : `NID ${g.nid}`}
              </p>
            </div>
            <button className="underline" onClick={() => setHistoryId(g.id)}>
              History
            </button>
            <button
              className="underline"
              onClick={() => {
                setError('')
                setForm(g)
              }}
            >
              Edit
            </button>
            {admin && (
              <>
                <button
                  className="underline"
                  aria-pressed={!!g.vip}
                  onClick={() => h.flagGuest(g, 'vip')}
                >
                  {g.vip ? 'Remove VIP' : 'Mark VIP'}
                </button>
                <button
                  className="text-red-600 underline"
                  aria-pressed={!!g.blacklisted}
                  onClick={() => h.flagGuest(g, 'blacklisted')}
                >
                  {g.blacklisted ? 'Unblock' : 'Blacklist'}
                </button>
              </>
            )}
          </li>
        ))}
      </ul>

      {form && (
        <Modal title={form.id ? 'Edit guest' : 'Add guest'} onClose={() => setForm(null)}>
          <form className="space-y-2" onSubmit={save}>
            <label className="flex gap-2 text-sm">
              <input
                type="checkbox"
                checked={!!form.foreign}
                onChange={e => setForm({ ...form, foreign: e.target.checked })}
              />
              Foreign guest
            </label>
            {input('name', 'Name', true)}
            {input('fatherName', "Father's name")}
            {input('phone', 'Phone', true)}
            {input('address', 'Address')}
            {form.foreign ? (
              <>
                {input('passport', 'Passport number', true)}
                {input('visa', 'Visa number', true)}
                {input('nationality', 'Nationality', true)}
              </>
            ) : (
              input('nid', 'NID number', true)
            )}
            {photos.map(([key, label]) => (
              <label key={key} className="block text-xs">
                {label}
                <input
                  type="file"
                  accept="image/*"
                  className="block w-full"
                  onChange={async e => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    try {
                      const url = await readImage(file)
                      setForm(f => f && { ...f, [key]: url })
                    } catch {
                      setError('That image could not be read. Try a JPG or PNG.')
                    }
                  }}
                />
                {form[key] && (
                  <img src={form[key]} alt={label} className="mt-1 h-24 rounded-md border" />
                )}
              </label>
            ))}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button className="btn w-full">Save guest</button>
          </form>
        </Modal>
      )}

      {guest && (
        <Modal drawer title={guest.name} onClose={() => setHistoryId('')}>
          {!stays.length && <p className="text-sm text-slate-500">No stays yet.</p>}
          {stays.map(b => {
            const bill = h.balance(b)
            return (
              <div key={b.id} className="rounded-lg border p-3 text-sm">
                <p className="font-semibold">
                  Room {h.rooms.find(r => r.id === b.roomId)?.number ?? b.roomId},{' '}
                  {b.status === 'ACTIVE' ? 'staying now' : 'checked out'}
                </p>
                <p>
                  {b.checkIn} to {b.checkedOutOn ?? b.checkOut} ({bill.nights} night
                  {bill.nights > 1 ? 's' : ''})
                </p>
                <p className="text-slate-500">
                  Total ৳{bill.total}, paid ৳{bill.paid}, due ৳{bill.due}
                </p>
              </div>
            )
          })}
        </Modal>
      )}
    </div>
  )
}
