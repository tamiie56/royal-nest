import React, { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { HotelProvider } from './context/HotelContext'
import './index.css'

const AdminApp = lazy(() => import('./AdminApp'))
const Website = lazy(() => import('./site/Website'))
const BookPage = lazy(() => import('./site/BookPage'))
const AuthPage = lazy(() => import('./site/AuthPage'))

// The admin panel keeps its own routes under /admin
const admin = /^\/admin(\/|$)/.test(location.pathname)

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HotelProvider>
      <BrowserRouter basename={admin ? '/admin' : '/'}>
        <Suspense fallback={<p className="p-6 text-sm text-slate-500">Loading...</p>}>
          {!admin ? (
            <Routes>
              <Route path="/" element={<Website />} />
              <Route path="book" element={<BookPage />} />
              <Route path="signin" element={<AuthPage mode="signin" />} />
              <Route path="signup" element={<AuthPage mode="signup" />} />
              <Route path="*" element={<Website />} />
            </Routes>
          ) : (
            <AdminApp />
          )}
        </Suspense>
      </BrowserRouter>
    </HotelProvider>
  </React.StrictMode>,
)
