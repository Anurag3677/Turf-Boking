import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { user, role, logout } = useAuth()

  const navClass = ({ isActive }) =>
    `rounded-full px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'text-slate-200 hover:bg-white/10 hover:text-white'}`

  const userLinks = [
    { to: '/', label: 'Home' },
    { to: '/turfs', label: 'Turfs' },
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/my-bookings', label: 'Bookings' },
    { to: '/notifications', label: 'Alerts' },
  ]

  const managerLinks = [
    { to: '/manager/dashboard', label: 'Manager Home' },
    { to: '/manager/turfs', label: 'Manage Turfs' },
    { to: '/manager/requests', label: 'Requests' },
    { to: '/manager/reports', label: 'Reports' },
  ]

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Admin Home' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/turfs', label: 'Turfs' },
    { to: '/admin/notifications', label: 'Alerts' },
  ]

  const guestLinks = [
    { to: '/', label: 'Home' },
    { to: '/turfs', label: 'Turfs' },
  ]

  const links =
    role === 'manager'
      ? managerLinks
      : role === 'admin'
        ? adminLinks
        : role === 'user'
          ? userLinks
          : guestLinks

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="text-lg font-bold text-emerald-300">
          AV Arena
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={navClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        {user ? (
          <button onClick={logout} className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20">
            Logout
          </button>
        ) : (
          <Link to="/auth" className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-400">
            Login
          </Link>
        )}
      </div>
    </header>
  )
}

export default Navbar
