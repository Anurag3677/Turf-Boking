# AV Arena Hub - Turf Booking System (Frontend)

Premium, role-based turf booking frontend built with React and Tailwind CSS.

## Tech Stack

- React.js (functional components + hooks)
- React Router
- Tailwind CSS
- Context API (auth + role state)
- Axios (real API integration)
- Vite

## Roles Implemented

- User
- Manager (Turf Owner)
- Admin

## Core Features

### User Side

- Premium homepage with hero, search bar, featured turfs, testimonials
- Turf listing with location/date/time filters
- Turf details with available slots
- Booking flow + payment UI
- My bookings page
- User notifications

### Manager Side

- Manager dashboard with stats
- Manage turfs (add/edit/delete UI)
- Booking requests (approve/reject)
- Schedule management
- Reports page (stats + booking table)
- Manager notifications

### Admin Side

- Admin dashboard
- Manage users page
- Verify/manage turfs page
- Admin notifications

### Shared UX

- Role-based navbar and protected routes
- Responsive dark premium UI
- Loading states, error states, empty states
- Modal and toast-based feedback

## Project Structure

```text
src/
  components/
    home/
  context/
  pages/
    admin/
    common/
    manager/
    user/
  services/
```

## Run Locally

```bash
npm install
npm run dev
```

Then open the local URL shown in terminal (usually `http://localhost:5173` or next free port).

### Start Backend API (integration phase)

```bash
cd backend
npm install
npm run dev
```

Backend runs on `http://localhost:5000` by default, and frontend calls `http://localhost:5000/api`.

### Enable MySQL Mode (optional next phase)

1. Copy `backend/.env.example` to `backend/.env`
2. Set:
   - `USE_MYSQL=true`
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
3. Run DB scripts:
   - `npm --prefix backend run db:schema`
   - `npm --prefix backend run db:seed`
   - or one command: `npm --prefix backend run db:reset`
4. Restart backend with `npm --prefix backend run dev`

When `USE_MYSQL=false`, backend automatically uses in-memory data (safe fallback mode).

### MySQL Mode Quick Validation

1. Open `http://localhost:5000/api/health`
2. Confirm:
   - `mysql.enabled = true`
   - `mysql.connected = true`
3. Login from frontend using sample accounts
4. Create a booking from User flow and verify it appears in:
   - My Bookings (user)
   - Manager Reports

## Sample Login Accounts

1. Go to `/auth`
2. Choose role: `user`, `manager`, or `admin`
3. Use sample credentials:
   - User: `arun@mail.com` / `123456`
   - Manager: `priya@mail.com` / `123456`
   - Admin: `admin@avarena.com` / `123456`
4. Continue to role-specific dashboard

## Notes

- Backend integration is active with Express + JWT authentication.
- Data persists to MySQL when enabled; a fallback in-memory mode is available when MySQL is disabled.
- The app is now integrated with real API endpoints and ready for staging/testing.
