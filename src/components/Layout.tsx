import { useState } from 'react'
import { Navigate, NavLink, Outlet } from 'react-router-dom'
import { BarChart3, BedDouble, Brush, CalendarCheck, ClipboardList, CalendarDays, Clock, Crown, Settings, Wrench, FileText, Receipt, DoorOpen, LayoutDashboard, Menu, PanelLeft, ChevronsUpDown, Users, Wallet } from 'lucide-react'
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
  const link = ({ isActive }: { isActive: boolean }) => `flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium ${isActive ? 'bg-white text-[#1a1a1a] shadow-sm' : 'text-[#4a4a4a] hover:bg-[#f1f1f1]'}`
  return (
    <div className="admin min-h-screen bg-[#1a1a1a] text-[#303030] print:bg-white">
      <header className="print:hidden sticky top-0 z-30 flex h-14 items-center gap-3 bg-[#1a1a1a] px-4 text-[13px] text-[#e3e3e3]">
        <button aria-label="Open menu" className="md:hidden" onClick={() => setOpen(!open)}><Menu size={20} /></button>
        <button aria-label="Collapse sidebar" className="hidden rounded-lg p-1.5 hover:bg-white/10 md:block" onClick={() => setMini(!mini)}><PanelLeft size={18} /></button>
        {settings.logo ? <img src={settings.logo} alt="" className="h-6 w-6 object-contain" /> : <Crown size={20} className="text-brass" />}
        <span className="text-sm font-semibold text-white">{settings.name}</span>
        <div className="ml-auto flex items-center gap-2">
          <a href="/" className="rounded-lg px-3 py-1.5 hover:bg-white/10">View website</a>
          {role === 'Owner' && <button className="hidden rounded-lg px-3 py-1.5 hover:bg-white/10 sm:block" onClick={() => confirm('Reset all demo data?') && reset()}>Reset data</button>}
          <button className="flex items-center gap-2 rounded-lg bg-[#303030] py-1 pl-1 pr-3 hover:bg-[#434343]" aria-label="Switch role" onClick={() => setSwitching(true)}>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brass text-xs font-bold text-[#1a1a1a]">{role[0]}</span>
            <span className="font-medium text-white">{role}</span><ChevronsUpDown size={14} />
          </button>
          {switching && <RoleModal onClose={() => setSwitching(false)} />}
        </div>
      </header>
      <div className="flex min-h-[calc(100vh-3.5rem)] overflow-clip rounded-t-xl bg-[#f1f1f1] print:bg-white">
        {open && <div className="fixed inset-0 top-14 z-20 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}
        <aside className={`print:hidden fixed bottom-0 left-0 top-14 z-20 w-60 shrink-0 overflow-y-auto bg-[#ebebeb] p-3 transition-transform md:sticky md:h-[calc(100vh-3.5rem)] md:translate-x-0 ${open ? '' : '-translate-x-full'} ${mini ? 'md:w-16' : ''}`}>
          <nav className="space-y-0.5">
            {nav.filter(n => n.roles.includes(role) && n.to !== '/settings').map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end title={label} onClick={() => setOpen(false)} className={link}>
                <Icon size={17} className="shrink-0" /><span className={mini ? 'md:hidden' : ''}>{label}</span>
              </NavLink>
            ))}
            {nav.filter(n => n.roles.includes(role) && n.to === '/settings').map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end title={label} onClick={() => setOpen(false)} className={p => `${link(p)} !mt-6`}>
                <Icon size={17} className="shrink-0" /><span className={mini ? 'md:hidden' : ''}>{label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 p-4 md:p-6 print:p-0"><div className="mx-auto max-w-6xl print:max-w-none"><Outlet /></div></main>
      </div>
    </div>
  )
}
