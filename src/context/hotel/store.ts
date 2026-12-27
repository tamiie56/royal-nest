import type { HotelData, Role } from '../../types'

// What every group of actions needs from the store
export interface Store {
  data: HotelData
  commit: (action: string, fn: (d: HotelData) => Partial<HotelData>, by?: Role | 'Website') => void
}
