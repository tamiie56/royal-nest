# Royal Nest

Hotel website and admin panel built with React, TypeScript, Vite and Tailwind CSS.

This is a **demo for testing**. There is no backend, real login or real payment. All data is saved in the browser (`localStorage`), so a booking shows up in the admin panel only in the same browser on the same device.

## Setup

Node.js 18 or newer is needed.

```bash
npm install
npm run dev       # start the dev server
npm run build     # type check and production build
npm run preview   # preview the build
npm run format    # format the code with Prettier
```

## Features

**Website** (`/`): hotel pages, room search and online booking (`/book`), demo advance payment, invoice PDF, sign up and sign in.

**Admin panel** (`/admin`): dashboard, check-in and check-out, reservations, calendar, billing and printing, guest register, rooms, guests, housekeeping, maintenance, expenses, shifts, reports with audit log, hotel settings and staff logins.

## Demo logins

| Role         | Username       | Password                       |
| ------------ | -------------- | ------------------------------ |
| Owner        | `owner`        | `RoyalNest-owner-7Qx42`        |
| Manager      | `manager`      | `RoyalNest-manager-7Qx42`      |
| Receptionist | `receptionist` | `RoyalNest-receptionist-7Qx42` |
| Housekeeping | `housekeeping` | `RoyalNest-housekeeping-7Qx42` |

Each role has its own login page, for example `/admin/login/owner`. A password changed in Settings replaces the one above. **Reset data** (Owner only) restores the demo data.

## What to test

1. Book a room on the website, then open the admin panel in the same browser.
2. Confirm the booking in Reservations. In Reports, the audit log shows it as **Website**.
3. Check the guest in, add a charge, take a payment and check out.
4. Mark the room clean in Housekeeping.

## Folder structure

```
src/
  main.tsx          entry point and website routes
  AdminApp.tsx      admin routes (loaded only under /admin)
  context/          hotel store
    hotel/          stays, reservations, billing, rooms, guests
  pages/            admin pages
  components/       admin components
  site/             public website
  data/             demo data
```
