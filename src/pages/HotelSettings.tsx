import { useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import StaffLogins from '../components/StaffLogins'
import { useHotel } from '../context/HotelContext'

export default function HotelSettings() {
  const h = useHotel()
  const [form, setForm] = useState(h.settings)
  const [message, setMessage] = useState('')
  if (h.role !== 'Owner' && h.role !== 'Manager') return <Navigate to="/" replace />
  type Key = keyof typeof form
  const text = (k: Key, label: string, type = 'text', wide = false) => (
    <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
      {label}
      <input
        type={type}
        required={k === 'name'}
        className="input"
        value={String(form[k])}
        onChange={e => setForm({ ...form, [k]: e.target.value })}
      />
    </label>
  )
  const number = (k: Key, label: string, max?: number) => (
    <label className="block">
      {label}
      <input
        type="number"
        min="0"
        max={max}
        step="any"
        required
        className="input"
        value={Number(form[k])}
        onChange={e => setForm({ ...form, [k]: Number(e.target.value) })}
      />
    </label>
  )
  const area = (k: Key, label: string) => (
    <label className="block sm:col-span-2">
      {label}
      <textarea
        rows={2}
        className="input"
        value={String(form[k])}
        onChange={e => setForm({ ...form, [k]: e.target.value })}
      />
    </label>
  )
  const check = (k: Key, label: string) => (
    <label className="flex items-center gap-2 sm:col-span-2">
      <input
        type="checkbox"
        checked={Boolean(form[k])}
        onChange={e => setForm({ ...form, [k]: e.target.checked })}
      />
      {label}
    </label>
  )
  const card = (title: string, children: ReactNode) => (
    <section className="rounded-lg bg-white p-4">
      <h2 className="font-brand mb-3">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </section>
  )
  return (
    <div className="space-y-3">
      <form
        className="space-y-3"
        onSubmit={e => {
          e.preventDefault()
          h.commit('Updated hotel settings', () => ({ settings: form }))
          setMessage('Settings saved.')
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-brand text-3xl text-navy">Hotel settings</h1>
          <div className="flex items-center gap-3">
            {message && <p role="status">{message}</p>}
            <button className="btn">Save settings</button>
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="flex flex-col gap-3 [&>section]:flex-auto">
            {card(
              'Hotel profile',
              <>
                {text('name', 'Hotel name')}
                {text('phone', 'Phone', 'tel')}
                {text('email', 'Email', 'email', true)}
                {text('address', 'Address', 'text', true)}
                <label className="block sm:col-span-2">
                  Logo (under 200 KB)
                  <input
                    type="file"
                    accept="image/*"
                    className="block"
                    onChange={e => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      if (file.size > 200_000)
                        return setMessage('That logo is over 200 KB. Choose a smaller image.')
                      const reader = new FileReader()
                      reader.onload = () => setForm(f => ({ ...f, logo: reader.result as string }))
                      reader.readAsDataURL(file)
                    }}
                  />
                </label>
                {form.logo && (
                  <div className="flex items-center gap-3 sm:col-span-2">
                    <img src={form.logo} alt="Logo preview" className="h-12" />
                    <button
                      type="button"
                      className="underline"
                      onClick={() => setForm({ ...form, logo: '' })}
                    >
                      Remove logo
                    </button>
                  </div>
                )}
              </>,
            )}
            {card(
              'Stay and charges',
              <>
                {text('checkInTime', 'Default check-in time', 'time')}
                {text('checkOutTime', 'Default check-out time', 'time')}
                {number('earlyFee', 'Early check-in fee (% of nightly rent)', 100)}
                {number('lateFee', 'Late check-out fee (% of nightly rent)', 100)}
                {number('deposit', 'Default security deposit (৳)')}
              </>,
            )}
          </div>
          <div className="flex flex-col gap-3 [&>section]:flex-auto">
            {card(
              'Tax and invoice',
              <>
                {number('vat', 'VAT %', 100)}
                {text('bin', 'BIN (VAT registration no.)')}
                {area('footer', 'Invoice footer')}
                {area('receiptNote', 'Receipt thank-you message')}
                {check('signatures', 'Show signature lines on invoice')}
              </>,
            )}
            {card(
              'Payment details on invoice',
              <>
                {text('bkash', 'bKash number', 'tel')}
                {text('nagad', 'Nagad number', 'tel')}
                {text('bank', 'Bank account', 'text', true)}
              </>,
            )}
            {card('Website', check('onlineBooking', 'Accept online booking requests'))}
          </div>
        </div>
      </form>
      {h.role === 'Owner' && <StaffLogins />}
    </div>
  )
}
