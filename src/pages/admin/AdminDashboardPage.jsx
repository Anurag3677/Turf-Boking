import { useEffect, useState } from 'react'
import Loader from '../../components/Loader'
import ErrorState from '../../components/ErrorState'
import { getAllBookings, getAllTurfs, getAllUsers } from '../../services/api'

function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [users, turfs, bookings] = await Promise.all([
        getAllUsers(),
        getAllTurfs(),
        getAllBookings(),
      ])
      setStats({
        users: users.length,
        turfs: turfs.length,
        bookings: bookings.length,
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const cards = [
    { label: 'Total Users', value: stats?.users ?? 0 },
    { label: 'Total Turfs', value: stats?.turfs ?? 0 },
    { label: 'Total Bookings', value: stats?.bookings ?? 0 },
  ]

  return (
    <section className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur-sm sm:p-6">
      <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
      {loading && <Loader label="Loading admin stats..." />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {cards.map((card) => (
            <article key={card.label} className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900 to-emerald-950/40 p-5 shadow-lg">
              <p className="text-sm text-slate-300">{card.label}</p>
              <p className="mt-2 text-2xl font-bold text-white">{card.value}</p>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  )
}

export default AdminDashboardPage
