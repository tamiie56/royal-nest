import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router-dom'
import { Bell, Search, X } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import { day } from '../data/mock'

interface Hit {
  label: string
  hint: string
  to: string
}
const panel =
  'absolute z-40 mt-2 max-h-80 overflow-y-auto rounded-xl border border-[#d4d4d4] bg-white p-1 shadow-xl'
const row = 'flex justify-between gap-3 rounded-lg px-3 py-2 hover:bg-[#f1f1f1]'

export default function TopTools({ pages }: { pages: { to: string; label: string }[] }) {
  const h = useHotel()
  const [query, setQuery] = useState('')
  const [bell, setBell] = useState(false)
  // Phones show only a search icon until it is tapped
  const [search, setSearch] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const desk = h.role !== 'Housekeeping'

  // Close both dropdowns on an outside click or Escape
  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key !== 'Escape' : box.current?.contains(e.target as Node))
        return
      setQuery('')
      setBell(false)
      setSearch(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])

  const q = query.trim().toLowerCase()
  const all: Hit[] = [
    ...pages.map(p => ({ label: p.label, hint: 'Page', to: p.to })),
    ...h.rooms.map(r => ({ label: `Room ${r.number}`, hint: r.category, to: '/rooms' })),
    ...(desk ? h.guests.map(g => ({ label: g.name, hint: 'Guest', to: '/guests' })) : []),
  ]
  const hits = q
    ? all.filter(x => `${x.label} ${x.hint}`.toLowerCase().includes(q)).slice(0, 8)
    : []

  const due = h.bookings.filter(b => b.status === 'ACTIVE' && b.checkOut <= day()).length
  const count = (s: string) => h.rooms.filter(r => r.status === s).length
  const alerts = (
    [
      [desk ? due : 0, 'stays due to check out', '/front-desk/active'],
      [
        desk ? h.reservations.filter(r => r.status === 'Tentative').length : 0,
        'tentative reservations',
        '/bookings',
      ],
      [count('DIRTY'), 'rooms waiting for cleaning', '/housekeeping'],
      [count('MAINTENANCE'), 'rooms under maintenance', '/maintenance'],
    ] as const
  ).filter(a => a[0] > 0)

  return (
    <div ref={box} className="flex min-w-0 flex-1 items-center justify-end gap-2">
      <button
        type="button"
        aria-label="Open search"
        className="rounded-lg border border-[#d4d4d4] p-1.5 hover:bg-[#f1f1f1] md:hidden"
        onClick={() => {
          // Render first, so the phone keyboard opens on the same tap
          flushSync(() => {
            setSearch(true)
            setBell(false)
          })
          input.current?.focus()
        }}
      >
        <Search size={18} />
      </button>
      {search && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => {
            setSearch(false)
            setQuery('')
          }}
        />
      )}
      <div
        className={`relative mx-auto w-full max-w-md max-md:fixed max-md:inset-x-3 max-md:top-16 max-md:z-40 max-md:w-auto max-md:rounded-2xl max-md:bg-white max-md:p-3 max-md:shadow-2xl ${search ? '' : 'max-md:hidden'}`}
      >
        <div className="mb-2 flex items-center justify-between md:hidden">
          <p className="font-semibold">Search</p>
          <button
            type="button"
            aria-label="Close search"
            className="rounded-lg p-1.5 hover:bg-[#f1f1f1]"
            onClick={() => {
              setSearch(false)
              setQuery('')
            }}
          >
            <X size={18} />
          </button>
        </div>
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#616161]"
          />
          <input
            ref={input}
            type="search"
            aria-label="Search"
            placeholder="Search rooms, guests, pages"
            value={query}
            onFocus={() => setBell(false)}
            onChange={e => setQuery(e.target.value)}
            className="w-full rounded-lg border border-[#c9c9c9] bg-[#f7f7f7] py-1.5 pl-9 pr-3 outline-none max-md:py-2.5 max-md:text-base focus:border-[#303030] focus:bg-white"
          />
        </div>
        {q && (
          <div
            className={`${panel} inset-x-0 max-md:static max-md:max-h-[50vh] max-md:shadow-none`}
          >
            {hits.map((x, i) => (
              <Link
                key={i}
                to={x.to}
                className={row}
                onClick={() => {
                  setQuery('')
                  setSearch(false)
                }}
              >
                <b>{x.label}</b>
                <span className="text-[#616161]">{x.hint}</span>
              </Link>
            ))}
            {!hits.length && <p className="px-3 py-2 text-[#616161]">No results found.</p>}
          </div>
        )}
      </div>
      <div className="relative">
        <button
          aria-label={`Notifications, ${alerts.length} new`}
          aria-expanded={bell}
          className="relative rounded-lg border border-[#d4d4d4] p-1.5 hover:bg-[#f1f1f1]"
          onClick={() => {
            setBell(!bell)
            setQuery('')
          }}
        >
          <Bell size={18} />
          {alerts.length > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[0.625rem] font-bold text-white">
              {alerts.length}
            </span>
          )}
        </button>
        {bell && (
          <div className={`${panel} -right-24 w-72 sm:right-0`}>
            <p className="px-3 py-2 font-semibold">Notifications</p>
            {alerts.map(([n, text, to]) => (
              <Link key={to} to={to} className={row} onClick={() => setBell(false)}>
                <span>
                  <b>{n}</b>{' '}
                  {n === 1 ? text.replace(/^(stay|room|tentative reservation)s/, '$1') : text}
                </span>
              </Link>
            ))}
            {!alerts.length && <p className="px-3 py-2 text-[#616161]">You are all caught up.</p>}
          </div>
        )}
      </div>
    </div>
  )
}
