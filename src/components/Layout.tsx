import { useState } from 'react'
import { Navigate, NavLink, Outlet } from 'react-router-dom'
import { BarChart3, BedDouble, Brush, CalendarCheck, ClipboardList, CalendarDays, Clock, Crown, Settings, Wrench, FileText, Receipt, DoorOpen, LayoutDashboard, Menu, PanelLeft, Users, Wallet } from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import type { Role } from '../types'
import { SESSION } from '../pages/AdminLogin'
import RoleModal from './RoleModal'

const all: Role[] = ['Owner', 'Manager', 'Receptionist', 'Housekeeping']
const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: all },
  { to: '/front-desk/check-in', label: 'Check-in', icon: CalendarCheck, roles: all.slice(0, 3) },
  { to: '/front-desk/active', label: 'Active stays', icon: DoorOpen, roles: all.slice(0, 3) },
  { to: '/bookings', label: 'Reservations', icon: ClipboardList, roles: all.slice(0, 3) },
  { to: '/bookings/calendar', label: 'Calendar', icon: CalendarDays, roles: all.slice(0, 3) },
  { to: '/billing', label: 'Billing', icon: Receipt, roles: all.slice(0, 3) },
  { to: '/register', label: 'Guest register', icon: FileText, roles: all.slice(0, 3) },
  { to: '/rooms', label: 'Rooms', icon: BedDouble, roles: all },
  { to: '/guests', label: 'Guests', icon: Users, roles: all.slice(0, 3) },
  { to: '/housekeeping', label: 'Housekeeping', icon: Brush, roles: all },
  { to: '/maintenance', label: 'Maintenance', icon: Wrench, roles: all },
  { to: '/expenses', label: 'Expenses', icon: Wallet, roles: all.slice(0, 3) },
  { to: '/shifts', label: 'Shifts', icon: Clock, roles: all.slice(0, 3) },
  { to: '/reports', label: 'Reports', icon: BarChart3, roles: all.slice(0, 2) },
  { to: '/settings', label: 'Settings', icon: Settings, roles: all.slice(0, 2) },
]

export default function Layout() {
  const { role, reset, settings } = useHotel()
  const [mini, setMini] = useState(false)
  const [open, setOpen] = useState(false)
  const [switching, setSwitching] = useState(false)
  if (!localStorage.getItem(SESSION)) return <Navigate to="/login" replace />
  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-800">
      {open && <div className="fixed inset-0 z-20 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`print:hidden fixed inset-y-0 left-0 z-30 w-60 shrink-0 bg-navy text-slate-300 transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0 ${open ? '' : '-translate-x-full'} ${mini ? 'md:w-16' : ''}`}>
        <div className="flex h-16 items-center gap-3 border-b border-brass/30 px-5 text-brass">
          {settings.logo ? <img src={settings.logo} alt="" className="h-7 w-7 shrink-0 object-contain" /> : <Crown className="shrink-0" size={24} />}
          <span className={`font-brand text-2xl ${mini ? 'md:hidden' : ''}`}>{settings.name}</span>
        </div>
        <nav className="h-[calc(100vh-4rem)] space-y-1 overflow-y-auto p-3">
          {nav.filter(n => n.roles.includes(role)).map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end title={label} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold ${isActive ? 'bg-brass text-navy' : 'hover:bg-white/10'}`}>
              <Icon size={18} className="shrink-0" /><span className={mini ? 'md:hidden' : ''}>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="print:hidden sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-white px-4">
          <button aria-label="Open menu" className="md:hidden" onClick={() => setOpen(true)}><Menu /></button>
          <button aria-label="Collapse sidebar" className="hidden md:block" onClick={() => setMini(!mini)}><PanelLeft /></button>
          <div className="ml-auto flex items-center gap-3">
            <a href="/" className="text-xs underline">View website</a>
            {role === 'Owner' && <button className="text-xs text-slate-500 underline" onClick={() => confirm('Reset all demo data?') && reset()}>Reset data</button>}
            <span className="text-sm font-semibold">{role}</span>
            <button className="btn" onClick={() => setSwitching(true)}>Switch role</button>
            {switching && <RoleModal onClose={() => setSwitching(false)} />}
          </div>
        </header>
        <main className="p-4 md:p-6 print:p-0"><Outlet /></main>
      </div>
    </div>
  )
}
