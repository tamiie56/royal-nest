import type { FormEvent } from 'react'
import { useState } from 'react'
import { uid, useHotel } from '../context/HotelContext'
import type { Role } from '../types'

const roles: Role[] = ['Owner', 'Manager', 'Receptionist', 'Housekeeping']

export default function StaffLogins() {
  const h = useHotel()
  const [message, setMessage] = useState('')
  const read = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
  }
  const pick = (
    <select name="role" aria-label="Role" className="input !w-auto">
      {roles.map(r => (
        <option key={r}>{r}</option>
      ))}
    </select>
  )

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <section className="space-y-3 rounded-lg bg-white p-4">
        <h2 className="font-brand">Staff logins</h2>
        <form
          className="flex flex-wrap gap-2"
          onSubmit={e => {
            const v = read(e),
              username = v.username.trim().toLowerCase(),
              form = e.currentTarget
            if (
              h.staff.some(s => s.username === username) ||
              roles.some(r => r.toLowerCase() === username)
            )
              return setMessage('That username is taken.')
            h.commit(`Added staff ${v.name} (${v.role})`, d => ({
              staff: [
                ...d.staff,
                {
                  id: uid(),
                  name: v.name.trim(),
                  username,
                  password: v.password,
                  role: v.role as Role,
                },
              ],
            }))
            setMessage('Staff added.')
            form.reset()
          }}
        >
          <input name="name" required placeholder="Name" className="input !w-40" />
          <input name="username" required placeholder="Username" className="input !w-36" />
          <input
            name="password"
            required
            minLength={8}
            placeholder="Password (8 or more)"
            className="input !w-44"
          />
          {pick}
          <button className="btn">Add staff</button>
        </form>
        {h.staff.map(s => (
          <p key={s.id} className="flex justify-between border-t pt-2">
            <span>
              {s.name}, {s.username}, {s.role}
            </span>
            <button
              className="text-red-600 underline"
              onClick={() =>
                confirm(`Remove ${s.name}?`) &&
                h.commit(`Removed staff ${s.name}`, d => ({
                  staff: d.staff.filter(x => x.id !== s.id),
                }))
              }
            >
              Remove
            </button>
          </p>
        ))}
      </section>
      <section className="space-y-3 rounded-lg bg-white p-4">
        <h2 className="font-brand">Change a role password</h2>
        <form
          className="flex flex-wrap gap-2"
          onSubmit={e => {
            const v = read(e),
              form = e.currentTarget
            h.commit(`Changed ${v.role} password`, d => ({
              passwords: { ...d.passwords, [v.role]: v.password },
            }))
            setMessage(`${v.role} password changed.`)
            form.reset()
          }}
        >
          {pick}
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="New password (8 or more)"
            className="input !w-56"
          />
          <button className="btn">Change password</button>
        </form>
        {message && <p role="status">{message}</p>}
      </section>
    </div>
  )
}
