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
import Register from './pages/Register'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><HotelProvider><BrowserRouter><Routes>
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
      <Route path="*" element={<p className="text-slate-500">This module arrives in a later part.</p>} />
    </Route>
  </Routes></BrowserRouter></HotelProvider></React.StrictMode>,
)
