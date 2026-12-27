import type { FormEvent } from 'react'
import { uid, useHotel } from '../context/HotelContext'
import { day } from '../data/mock'

export default function Maintenance() {
  const h = useHotel()
  const num = (id: string) => h.rooms.find(r => r.id === id)?.number ?? id
  const admin = h.role === 'Owner' || h.role === 'Manager'
  const rooms = (
    <select name="roomId" aria-label="Room" className="input !w-auto">
      {h.rooms.map(r => (
        <option key={r.id} value={r.id}>
          {r.number}
        </option>
      ))}
    </select>
  )
  const read = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    e.currentTarget.reset()
    return v
  }
  return (
    <div className="space-y-3 text-sm">
      <h1 className="font-brand text-3xl text-navy">Maintenance</h1>
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={e => {
          const v = read(e)
          const block = !!v.block && h.rooms.find(r => r.id === v.roomId)?.status !== 'OCCUPIED'
          if (v.block && !block)
            alert('The room is occupied, so the ticket was saved without blocking it.')
          h.commit(`Maintenance ticket, room ${num(v.roomId)}: ${v.issue}`, d => ({
            tickets: [
              { id: uid(), roomId: v.roomId, issue: v.issue, status: 'OPEN', date: day() },
              ...d.tickets,
            ],
            rooms: block
              ? d.rooms.map(r => (r.id === v.roomId ? { ...r, status: 'MAINTENANCE' } : r))
              : d.rooms,
          }))
        }}
      >
        {rooms}
        <input name="issue" required placeholder="Issue" className="input !w-64" />
        <label className="flex gap-1">
          <input type="checkbox" name="block" />
          Block room
        </label>
        <button className="btn">Create ticket</button>
      </form>
      {h.tickets.map(t => (
        <div key={t.id} className="flex justify-between rounded-lg bg-white p-3">
          <span>
            Room {num(t.roomId)}: {t.issue} ({t.date})
          </span>
          {t.status === 'RESOLVED' ? (
            <span className="text-green-700">Resolved</span>
          ) : (
            admin && (
              <button
                className="underline"
                onClick={() =>
                  h.commit(`Resolved ticket, room ${num(t.roomId)}`, d => {
                    const tickets = d.tickets.map(x =>
                      x.id === t.id ? { ...x, status: 'RESOLVED' as const } : x,
                    )
                    const free = !tickets.some(x => x.roomId === t.roomId && x.status === 'OPEN')
                    return {
                      tickets,
                      rooms: d.rooms.map(r =>
                        r.id === t.roomId && free && r.status === 'MAINTENANCE'
                          ? { ...r, status: 'AVAILABLE' }
                          : r,
                      ),
                    }
                  })
                }
              >
                Resolve
              </button>
            )
          )}
        </div>
      ))}
      <h2 className="pt-4 font-brand text-xl">Lost and found</h2>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={e => {
          const v = read(e)
          h.commit(`Found item: ${v.item}`, d => ({
            lostFound: [
              { id: uid(), roomId: v.roomId, item: v.item, foundOn: v.date, returned: false },
              ...d.lostFound,
            ],
          }))
        }}
      >
        {rooms}
        <input name="item" required placeholder="Item" className="input !w-48" />
        <input name="date" type="date" required defaultValue={day()} className="input !w-auto" />
        <button className="btn">Log item</button>
      </form>
      {h.lostFound.map(i => (
        <label key={i.id} className="flex justify-between rounded-lg bg-white p-3">
          <span>
            {i.item}, room {num(i.roomId)}, {i.foundOn}
          </span>
          <span className="flex gap-2">
            <input
              type="checkbox"
              checked={i.returned}
              onChange={() =>
                h.commit(`Lost item ${i.returned ? 'unclaimed' : 'claimed'}: ${i.item}`, d => ({
                  lostFound: d.lostFound.map(x =>
                    x.id === i.id ? { ...x, returned: !x.returned } : x,
                  ),
                }))
              }
            />
            Claimed
          </span>
        </label>
      ))}
    </div>
  )
}
