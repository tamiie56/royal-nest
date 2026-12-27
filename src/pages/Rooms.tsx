import { useState, type FormEvent } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import Modal from '../components/Modal'
import { useHotel } from '../context/HotelContext'
import type { Category, Floor, Room } from '../types'

const AMENITIES = ['AC', 'Wi-Fi', 'Geyser', 'Balcony', 'TV', 'Attached bath']
type Edit =
  | { kind: 'floor'; item?: Floor }
  | { kind: 'category'; item?: Category }
  | { kind: 'room'; item?: Room }
const fields = [
  ['price', 'Regular price'],
  ['weekendPrice', 'Weekend price (Fri, Sat)'],
  ['extraBed', 'Extra bed charge'],
  ['maxAdults', 'Max adults'],
  ['maxChildren', 'Max children'],
] as const

export default function Rooms() {
  const h = useHotel()
  const [edit, setEdit] = useState<Edit | null>(null)
  const [error, setError] = useState('')
  const admin = h.role === 'Owner' || h.role === 'Manager'
  const open = (e: Edit) => {
    setError('')
    setEdit(e)
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const s = (k: string) => String(f.get(k) ?? '').trim()
    let err = ''
    if (edit!.kind === 'floor') {
      const id = edit!.item?.id ?? Number(s('id'))
      if (!edit!.item && h.floors.some(x => x.id === id)) err = `Floor ${id} already exists.`
      else h.saveFloor({ id, name: s('name') })
    } else if (edit!.kind === 'category') {
      const nums = Object.fromEntries(fields.map(([k]) => [k, Number(s(k))])) as Pick<
        Category,
        (typeof fields)[number][0]
      >
      err = h.saveCategory({ id: edit!.item?.id ?? '', name: s('name'), ...nums })
    } else {
      const old = edit!.item as Room | undefined
      err = h.saveRoom({
        id: old?.id ?? '',
        status: old?.status ?? 'AVAILABLE',
        rate: old?.rate ?? 0,
        number: s('number'),
        floor: Number(s('floor')),
        category: s('category'),
        amenities: f.getAll('amenities') as string[],
      })
    }
    setError(err)
    if (!err) setEdit(null)
  }

  const heading = (text: string, kind: Edit['kind']) => (
    <div className="flex items-center justify-between">
      <h2 className="font-brand text-xl">{text}</h2>
      {admin && (
        <button className="btn" onClick={() => open({ kind })}>
          Add {kind}
        </button>
      )}
    </div>
  )
  const pencil = (e: Edit) =>
    admin && (
      <button aria-label="Edit" onClick={() => open(e)}>
        <Pencil size={14} />
      </button>
    )

  return (
    <div className="space-y-5">
      <h1 className="font-brand text-3xl text-navy">Rooms and categories</h1>
      {heading('Floors', 'floor')}
      <div className="flex flex-wrap gap-2">
        {h.floors.map(f => (
          <span
            key={f.id}
            className="flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm"
          >
            {f.name}
            {pencil({ kind: 'floor', item: f })}
            {admin && (
              <button
                aria-label={`Delete ${f.name}`}
                onClick={() => confirm(`Delete ${f.name}?`) && setError(h.deleteFloor(f))}
              >
                <Trash2 size={14} />
              </button>
            )}
          </span>
        ))}
      </div>
      {heading('Categories', 'category')}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {h.categories.map(c => (
          <div key={c.id} className="rounded-lg border-l-4 border-brass bg-white p-3 text-sm">
            <div className="flex justify-between font-semibold">
              {c.name}
              <span className="flex gap-2">
                {pencil({ kind: 'category', item: c })}
                {admin && (
                  <button
                    aria-label={`Delete ${c.name}`}
                    onClick={() => confirm(`Delete ${c.name}?`) && setError(h.deleteCategory(c))}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </span>
            </div>
            <p>
              ৳{c.price} regular, ৳{c.weekendPrice} weekend
            </p>
            <p className="text-slate-500">
              Extra bed ৳{c.extraBed}. Adults {c.maxAdults}, children {c.maxChildren}
            </p>
          </div>
        ))}
      </div>
      {heading('Rooms', 'room')}
      {error && !edit && <p className="text-sm text-red-600">{error}</p>}
      <div className="overflow-x-auto rounded-lg bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-slate-500">
            <tr>
              {['Room', 'Floor', 'Category', 'Amenities', ''].map(x => (
                <th key={x} className="p-3">
                  {x}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {h.rooms.map(r => (
              <tr key={r.id} className="border-b">
                <td className="p-3 font-semibold">{r.number}</td>
                <td className="p-3">{h.floors.find(f => f.id === r.floor)?.name}</td>
                <td className="p-3">{r.category}</td>
                <td className="p-3">
                  {r.amenities?.map(a => (
                    <span
                      key={a}
                      className="mr-1 inline-block rounded bg-slate-700 px-2 text-xs text-white"
                    >
                      {a}
                    </span>
                  ))}
                </td>
                <td className="p-3">
                  {admin && (
                    <div className="flex gap-3">
                      {pencil({ kind: 'room', item: r })}
                      <button
                        aria-label="Delete"
                        onClick={() =>
                          confirm(`Delete room ${r.number}?`) && setError(h.deleteRoom(r))
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {edit && (
        <Modal
          title={`${edit.item ? 'Edit' : 'Add'} ${edit.kind}`}
          onClose={() => {
            setEdit(null)
            setError('')
          }}
        >
          <form className="space-y-2" onSubmit={submit}>
            {edit.kind === 'floor' && (
              <>
                {!edit.item && (
                  <input
                    name="id"
                    type="number"
                    min="0"
                    required
                    placeholder="Floor number"
                    className="input"
                  />
                )}
                <input
                  name="name"
                  required
                  defaultValue={edit.item?.name}
                  placeholder="Floor name"
                  className="input"
                />
              </>
            )}
            {edit.kind === 'category' && (
              <>
                <input
                  name="name"
                  required
                  defaultValue={edit.item?.name}
                  placeholder="Category name"
                  className="input"
                />
                {fields.map(([k, label]) => (
                  <label key={k} className="block text-xs">
                    {label}
                    <input
                      name={k}
                      type="number"
                      min="0"
                      required
                      defaultValue={edit.item?.[k]}
                      className="input"
                    />
                  </label>
                ))}
              </>
            )}
            {edit.kind === 'room' && (
              <>
                <input
                  name="number"
                  required
                  defaultValue={edit.item?.number}
                  placeholder="Room number"
                  className="input"
                />
                <select name="floor" defaultValue={edit.item?.floor} className="input">
                  {h.floors.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
                <select name="category" defaultValue={edit.item?.category} className="input">
                  {h.categories.map(c => (
                    <option key={c.id}>{c.name}</option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-3 text-sm">
                  {AMENITIES.map(a => (
                    <label key={a} className="flex gap-1">
                      <input
                        type="checkbox"
                        name="amenities"
                        value={a}
                        defaultChecked={edit.item?.amenities?.includes(a)}
                      />
                      {a}
                    </label>
                  ))}
                </div>
              </>
            )}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button className="btn w-full">Save {edit.kind}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
