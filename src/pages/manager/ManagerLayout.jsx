import { Outlet } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'

function ManagerLayout() {
  return (
    <div className="grid gap-6 rounded-3xl border border-white/10 bg-slate-900/40 p-4 backdrop-blur-sm lg:grid-cols-[260px_1fr]">
      <Sidebar />
      <div>
        <Outlet />
      </div>
    </div>
  )
}

export default ManagerLayout
