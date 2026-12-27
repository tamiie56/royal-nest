import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { seed } from '../data/mock'
import type { HotelData, Role } from '../types'
import { billingActions } from './hotel/billing'
import { guestActions } from './hotel/guests'
import { uid } from './hotel/helpers'
import { queries } from './hotel/queries'
import { reservationActions } from './hotel/reservations'
import { roomActions } from './hotel/rooms'
import { stayActions } from './hotel/stays'
import { KEY, load } from './hotel/storage'
import type { Store } from './hotel/store'

export { holds, isWeekend, uid } from './hotel/helpers'
export type { CheckInInput } from './hotel/stays'

function useStore() {
  const [data, setData] = useState<HotelData>(load)
  const [role, setRole] = useState<Role>(
    () => (localStorage.getItem(KEY + '-role') as Role) || 'Owner',
  )
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch {
      alert(
        'Browser storage is full. The last change will be lost on reload; use smaller or fewer photos.',
      )
    }
  }, [data])
  useEffect(() => {
    localStorage.setItem(KEY + '-role', role)
  }, [role])

  // Keeps an open admin tab in step with bookings made in another tab
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === KEY) setData(load())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const commit: Store['commit'] = (action, fn, by = role) =>
    setData(d => ({
      ...d,
      ...fn(d),
      audit: [{ id: uid(), at: new Date().toISOString(), role: by, action }, ...d.audit],
    }))

  const store = { data, commit, ...queries(data) }

  return {
    ...data,
    commit,
    role,
    setRole,
    balance: store.balance,
    conflict: store.conflict,
    ...stayActions(store),
    ...reservationActions(store),
    ...billingActions(store),
    ...roomActions(store),
    ...guestActions(store),
    reset: () => setData(seed()),
  }
}

const Ctx = createContext<ReturnType<typeof useStore> | null>(null)
export function HotelProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStore()}>{children}</Ctx.Provider>
}
export const useHotel = () => useContext(Ctx)!
