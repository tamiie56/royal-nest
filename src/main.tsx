import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { HotelProvider } from './context/HotelContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Rooms from './pages/Rooms'
import Guests from './pages/Guests'
import CheckIn from './pages/CheckIn'
import ActiveStays from './pages/ActiveStays'
import Bookings from './pages/Bookings'
import Calendar from './pages/Calendar'
import Billing from './pages/Billing'
import PrintBill from './pages/PrintBill'
import AdminLogin from './pages/AdminLogin'
import Register from './pages/Register'
import Housekeeping from './pages/Housekeeping'
import Maintenance from './pages/Maintenance'
import Expenses from './pages/Expenses'
import Shifts from './pages/Shifts'
import Reports from './pages/Reports'
import HotelSettings from './pages/HotelSettings'
import Website from './site/Website'
import BookPage from './site/BookPage'
import AuthPage from './site/AuthPage'
import './index.css'

// The admin panel keeps its own routes under /admin
const admin = /^\/admin(\/|$)/.test(location.pathname)

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><HotelProvider><BrowserRouter basename={admin ? '/admin' : '/'}>{!admin ? <Routes>
    <Route path="/" element={<Website />} />
    <Route path="book" element={<BookPage />} />
    <Route path="signin" element={<AuthPage mode="signin" />} />
    <Route path="signup" element={<AuthPage mode="signup" />} />
    <Route path="*" element={<Website />} />
  </Routes> : <Routes>
    <Route path="login/:role?" element={<AdminLogin />} />
    <Route path="print/:format/:id" element={<PrintBill />} />
    <Route element={<Layout />}>
      <Route index element={<Dashboard />} />
      <Route path="rooms" element={<Rooms />} />
      <Route path="guests" element={<Guests />} />
      <Route path="front-desk/check-in" element={<CheckIn />} />
      <Route path="front-desk/active" element={<ActiveStays />} />
      <Route path="bookings" element={<Bookings />} />
      <Route path="bookings/calendar" element={<Calendar />} />
      <Route path="billing/:id?" element={<Billing />} />
      <Route path="register" element={<Register />} />
      <Route path="housekeeping" element={<Housekeeping />} />
      <Route path="maintenance" element={<Maintenance />} />
      <Route path="expenses" element={<Expenses />} />
      <Route path="shifts" element={<Shifts />} />
      <Route path="reports" element={<Reports />} />
      <Route path="settings" element={<HotelSettings />} />
      <Route path="*" element={<p className="text-slate-500">This module arrives in a later part.</p>} />
    </Route>
  </Routes>}</BrowserRouter></HotelProvider></React.StrictMode>,
)
