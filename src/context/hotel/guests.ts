import type { Guest } from '../../types'
import { uid, sameId } from './helpers'
import type { Store } from './store'

export const guestActions = ({ commit, data }: Store) => ({
  saveGuest(g: Guest) {
    const idNo = (g.foreign ? g.passport : g.nid) ?? ''
    if (data.guests.some(x => x.id !== g.id && sameId(x, idNo)))
      return 'Another guest already has this NID or passport number.'
    commit(`Saved guest ${g.name}`, d => ({
      guests: g.id
        ? d.guests.map(x => (x.id === g.id ? g : x))
        : [...d.guests, { ...g, id: uid() }],
    }))
    return ''
  },
  flagGuest(g: Guest, flag: 'vip' | 'blacklisted') {
    commit(`${g[flag] ? 'Removed' : 'Set'} ${flag}: ${g.name}`, d => ({
      guests: d.guests.map(x => (x.id === g.id ? { ...x, [flag]: !x[flag] } : x)),
    }))
  },
})
