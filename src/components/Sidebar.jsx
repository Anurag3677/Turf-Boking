import { NavLink } from 'react-router-dom'

function Sidebar() {
  const linkClass = ({ isActive }) =>
    `block rounded-xl px-4 py-2 text-sm font-medium transition ${isActive ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`

  return (
    <aside className="space-y-2 rounded-2xl border border-white/10 bg-slate-900/70 p-4 shadow-xl backdrop-blur-sm">
      <NavLink to="/manager/dashboard" className={linkClass}>
        Dashboard
      </NavLink>
      <NavLink to="/manager/turfs" className={linkClass}>
        Manage Turfs
      </NavLink>
      <NavLink to="/manager/requests" className={linkClass}>
        Booking Requests
      </NavLink>
      <NavLink to="/manager/schedule" className={linkClass}>
        Schedule Management
      </NavLink>
      <NavLink to="/manager/reports" className={linkClass}>
        Reports
      </NavLink>
      <NavLink to="/manager/notifications" className={linkClass}>
        Notifications
      </NavLink>
    </aside>
  )
}

export default Sidebar
