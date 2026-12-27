import type { Category, Floor, Room, RoomStatus } from '../../types'
import { uid, roomNumber, withRoomStatus } from './helpers'
import type { Store } from './store'

export const roomActions = ({ commit, data }: Store) => ({
  saveFloor(f: Floor) {
    commit(`Saved ${f.name}`, d => ({
      floors: [...d.floors.filter(x => x.id !== f.id), f].sort((a, b) => a.id - b.id),
    }))
  },
  saveCategory(c: Category) {
    if (data.categories.some(x => x.id !== c.id && x.name.toLowerCase() === c.name.toLowerCase()))
      return 'A category with this name already exists.'
    const old = data.categories.find(x => x.id === c.id)
    commit(`Saved category ${c.name}`, d => ({
      categories: old
        ? d.categories.map(x => (x.id === c.id ? c : x))
        : [...d.categories, { ...c, id: uid() }],
      rooms: d.rooms.map(r =>
        r.category === old?.name ? { ...r, category: c.name, rate: c.price } : r,
      ),
    }))
    return ''
  },
  saveRoom(room: Room) {
    if (data.rooms.some(x => x.id !== room.id && x.number === room.number))
      return `Room ${room.number} already exists.`
    const rate = data.categories.find(x => x.name === room.category)?.price ?? room.rate
    commit(`Saved room ${room.number}`, d => ({
      rooms: (room.id
        ? d.rooms.map(x => (x.id === room.id ? { ...room, rate } : x))
        : [...d.rooms, { ...room, id: uid(), rate }]
      ).sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true })),
    }))
    return ''
  },
  deleteRoom(room: Room) {
    if (
      room.status === 'OCCUPIED' ||
      data.bookings.some(b => b.roomId === room.id) ||
      data.reservations.some(r => r.roomId === room.id)
    )
      return 'This room has bookings or reservations, so it cannot be deleted. Set it to maintenance instead.'
    commit(`Deleted room ${room.number}`, d => ({ rooms: d.rooms.filter(x => x.id !== room.id) }))
    return ''
  },
  deleteFloor(f: Floor) {
    if (data.rooms.some(r => r.floor === f.id))
      return `${f.name} still has rooms. Move or delete them first.`
    commit(`Deleted ${f.name}`, d => ({ floors: d.floors.filter(x => x.id !== f.id) }))
    return ''
  },
  deleteCategory(c: Category) {
    if (data.rooms.some(r => r.category === c.name))
      return `${c.name} is still used by rooms. Change those rooms first.`
    commit(`Deleted category ${c.name}`, d => ({
      categories: d.categories.filter(x => x.id !== c.id),
    }))
    return ''
  },
  setRoomStatus(roomId: string, status: RoomStatus) {
    commit(`Room ${roomNumber(data, roomId)} set to ${status}`, d => ({
      rooms: withRoomStatus(d, roomId, status),
      tickets:
        status === 'AVAILABLE' && d.rooms.find(r => r.id === roomId)?.status === 'MAINTENANCE'
          ? d.tickets.map(t => (t.roomId === roomId ? { ...t, status: 'RESOLVED' } : t))
          : d.tickets,
    }))
  },
})
