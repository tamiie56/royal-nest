import { useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  BarChart3,
  BedDouble,
  Brush,
  CalendarCheck,
  ClipboardList,
  CalendarDays,
  Clock,
  Crown,
  Settings,
  Wrench,
  FileText,
  Receipt,
  DoorOpen,
  LayoutDashboard,
  Menu,
  ExternalLink,
  RotateCcw,
  ChevronsUpDown,
  Users,
  Wallet,
} from 'lucide-react'
import { useHotel } from '../context/HotelContext'
import type { Role } from '../types'
import { SESSION } from '../pages/AdminLogin'
import RoleModal from './RoleModal'
import Modal from './Modal'
import TopTools from './TopTools'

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
  const { pathname } = useLocation()
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const [switching, setSwitching] = useState(false)
  const [resetting, setResetting] = useState(false)
  if (!localStorage.getItem(SESSION)) return <Navigate to="/login" replace />
  const link = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[0.8125rem] font-medium ${isActive ? 'bg-[#ebebeb] font-semibold text-[#1a1a1a]' : 'text-[#4a4a4a] hover:bg-[#f4f4f4]'}`
  const item =
    'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[0.8125rem] font-medium text-[#4a4a4a] hover:bg-[#f4f4f4]'
  const items = nav.filter(n => n.roles.includes(role))
  const entry = ({ to, label, icon: Icon }: (typeof nav)[number]) => (
    <NavLink key={to} to={to} end onClick={() => setOpen(false)} className={link}>
      <Icon size={17} className="shrink-0" />
      <span>{label}</span>
    </NavLink>
  )
  // The longest matching menu path names the current page, so /billing/123 still reads Billing
  const page = nav
    .filter(n => pathname === n.to || pathname.startsWith(`${n.to}/`))
    .sort((a, b) => b.to.length - a.to.length)[0]
  // The menu button opens the drawer on phones and hides or shows the sidebar on wider screens
  const toggle = () =>
    window.matchMedia('(min-width: 768px)').matches ? setHidden(!hidden) : setOpen(!open)
  return (
    <div className="admin min-h-screen bg-white text-[#303030] print:bg-white">
      <header className="print:hidden sticky top-0 z-30 flex h-14 bg-white text-[0.8125rem] text-[#303030]">
        <div
          className={`flex min-w-0 items-center border-b md:shrink-0 border-[#d4d4d4] px-2 ${hidden ? '' : 'md:w-60 md:border-b-0 md:border-r'}`}
        >
          <button
            type="button"
            aria-label="Toggle sidebar"
            title="Show or hide sidebar"
            className="shrink-0 rounded-lg p-1.5 hover:bg-[#f1f1f1]"
            onClick={toggle}
          >
            <Menu size={22} />
          </button>
          {/* A full page load, because the website lives outside the /admin router */}
          <a
            href="/"
            title="Go to website"
            className="flex min-w-0 items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-[#f1f1f1]"
          >
            <span className="shrink-0">
              {settings.logo ? (
                <img src={settings.logo} alt="" className="h-6 w-6 shrink-0 object-contain" />
              ) : (
                <Crown size={20} className="shrink-0 text-brass" />
              )}
            </span>
            <span className="truncate text-sm font-semibold">{settings.name}</span>
          </a>
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-3 border-b border-[#d4d4d4] px-4">
          <nav
            aria-label="Breadcrumb"
            className="hidden shrink-0 items-center gap-2 whitespace-nowrap md:flex"
          >
            <Link to="/" className="text-[#616161] hover:text-[#1a1a1a]">
              Main Menu
            </Link>
            {page && (
              <>
                <span aria-hidden="true" className="text-[#8a8a8a]">
                  &gt;
                </span>
                <span aria-current="page" className="font-semibold text-[#1a1a1a]">
                  {page.label}
                </span>
              </>
            )}
          </nav>
          <TopTools
            pages={nav.filter(n => n.roles.includes(role)).map(n => ({ to: n.to, label: n.label }))}
          />
          <div className="flex items-center gap-2">
            <button
              className="flex items-center gap-2 rounded-lg border border-[#d4d4d4] py-1 pl-1 pr-2 hover:bg-[#f1f1f1]"
              aria-label="Switch role"
              onClick={() => setSwitching(true)}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brass text-xs font-bold text-[#1a1a1a]">
                {role[0]}
              </span>
              <span className="hidden font-medium sm:block">{role}</span>
              <ChevronsUpDown size={14} />
            </button>
            {switching && <RoleModal onClose={() => setSwitching(false)} />}
          </div>
        </div>
      </header>
      <div className="flex min-h-[calc(100vh-3.5rem)] bg-[#f1f1f1] print:bg-white">
        {open && (
          <div
            className="fixed inset-0 top-14 z-20 bg-black/40 md:hidden"
            onClick={() => setOpen(false)}
          />
        )}
        <aside
          className={`print:hidden fixed bottom-0 left-0 top-14 z-20 flex w-60 shrink-0 flex-col overflow-y-auto border-r border-[#d4d4d4] bg-white p-3 transition-transform md:sticky md:h-[calc(100vh-3.5rem)] md:translate-x-0 ${open ? '' : '-translate-x-full'} ${hidden ? 'md:hidden' : ''}`}
        >
          <nav className="space-y-0.5">{items.filter(n => n.to !== '/settings').map(entry)}</nav>
          <div className="mt-auto space-y-0.5 pt-6">
            <a href="/" className={item}>
              <ExternalLink size={17} className="shrink-0" />
              View website
            </a>
            {role === 'Owner' && (
              <button
                className={item}
                onClick={() => {
                  setOpen(false)
                  setResetting(true)
                }}
              >
                <RotateCcw size={17} className="shrink-0" />
                Reset data
              </button>
            )}
            {items.filter(n => n.to === '/settings').map(entry)}
          </div>
        </aside>
        <main className="min-w-0 flex-1 p-4 md:p-6 print:p-0">
          <Outlet />
        </main>
      </div>
      {resetting && (
        <Modal title="Reset all data?" onClose={() => setResetting(false)}>
          <p>
            Every booking, guest, payment and setting will be erased and replaced with the demo
            data. This cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <button
              autoFocus
              className="rounded-lg border border-[#d4d4d4] px-3 py-1.5 text-xs font-semibold hover:bg-[#f1f1f1]"
              onClick={() => setResetting(false)}
            >
              Cancel
            </button>
            <button
              className="btn !bg-red-600"
              onClick={() => {
                reset()
                setResetting(false)
              }}
            >
              Yes, reset data
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
