import { useHotel } from '../context/HotelContext'

export default function Housekeeping() {
  const h = useHotel()
  const dirty = h.rooms.filter(r => r.status === 'DIRTY')
  return (
    <div className="space-y-3">
      <h1 className="font-brand text-3xl text-navy">Housekeeping</h1>
      {!dirty.length && <p className="text-sm text-slate-500">All rooms are clean.</p>}
      {dirty.map(r => (
        <div
          key={r.id}
          className="flex flex-wrap items-center gap-3 rounded-lg border-l-4 border-yellow-400 bg-white p-3 text-sm"
        >
          <b className="mr-auto">
            Room {r.number}, {r.category}
          </b>
          <input
            aria-label="Cleaner name"
            placeholder="Cleaner name"
            className="input !w-48"
            value={r.cleaner ?? ''}
            onChange={e => {
              const cleaner = e.target.value
              h.commit('', d => ({
                audit: d.audit,
                rooms: d.rooms.map(x => (x.id === r.id ? { ...x, cleaner } : x)),
              }))
            }}
          />
          <button
            className="btn"
            disabled={!r.cleaner?.trim()}
            onClick={() =>
              h.commit(`Room ${r.number} set to AVAILABLE, cleaned by ${r.cleaner}`, d => ({
                rooms: d.rooms.map(x =>
                  x.id === r.id ? { ...x, status: 'AVAILABLE', cleaner: undefined } : x,
                ),
              }))
            }
          >
            Mark available
          </button>
        </div>
      ))}
    </div>
  )
}
