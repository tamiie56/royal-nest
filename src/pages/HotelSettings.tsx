import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useHotel } from '../context/HotelContext'

const fields = [['name', 'Hotel name', 'text'], ['address', 'Address', 'text'], ['phone', 'Phone', 'tel'], ['checkInTime', 'Default check-in time', 'time'], ['checkOutTime', 'Default check-out time', 'time']] as const

export default function HotelSettings() {
  const h = useHotel()
  const [form, setForm] = useState(h.settings)
  const [message, setMessage] = useState('')
  if (h.role !== 'Owner' && h.role !== 'Manager') return <Navigate to="/" replace />
  return (
    <div className="mx-auto max-w-xl space-y-3">
      <h1 className="font-brand text-3xl text-navy">Hotel settings</h1>
      <form className="space-y-2 text-sm" onSubmit={e => { e.preventDefault(); h.commit('Updated hotel settings', () => ({ settings: form })); setMessage('Settings saved.') }}>
        {fields.map(([k, label, type]) => <label key={k} className="block">{label}<input type={type} required={k === 'name'} className="input" value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} /></label>)}
        <label className="block">VAT %<input type="number" min="0" max="100" step="0.5" required className="input" value={form.vat} onChange={e => setForm({ ...form, vat: Number(e.target.value) })} /></label>
        <label className="block">Invoice footer<textarea rows={3} className="input" value={form.footer} onChange={e => setForm({ ...form, footer: e.target.value })} /></label>
        <label className="block">Logo (under 200 KB)<input type="file" accept="image/*" className="block" onChange={e => {
          const file = e.target.files?.[0]
          if (!file) return
          if (file.size > 200_000) return setMessage('That logo is over 200 KB. Choose a smaller image.')
          const reader = new FileReader()
          reader.onload = () => setForm(f => ({ ...f, logo: reader.result as string }))
          reader.readAsDataURL(file)
        }} /></label>
        {form.logo && <div className="flex items-center gap-3"><img src={form.logo} alt="Logo preview" className="h-12" /><button type="button" className="underline" onClick={() => setForm({ ...form, logo: '' })}>Remove logo</button></div>}
        {message && <p role="status">{message}</p>}
        <button className="btn">Save settings</button>
      </form>
      {h.role === 'Owner' && <button className="btn !bg-red-600" onClick={() => { if (confirm('Erase all data and load the demo data again?')) { h.reset(); location.reload() } }}>Reset demo data</button>}
    </div>
  )
}
