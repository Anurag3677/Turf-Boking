import { useEffect, useState } from 'react'
import Loader from '../../components/Loader'
import ErrorState from '../../components/ErrorState'
import { getManagerStats } from '../../services/api'

function ManagerDashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setStats(await getManagerStats())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) return <Loader label="Loading manager dashboard..." />
  if (error) return <ErrorState message={error} onRetry={load} />

  const cards = [
    { label: 'Total Bookings', value: stats.totalBookings },
    { label: 'Total Earnings', value: `Rs ${stats.earnings}` },
    { label: 'Online Revenue', value: `Rs ${stats.onlineEarnings || 0}` },
    { label: 'Total Turfs', value: stats.totalTurfs },
  ]

  return (
    <section className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur-sm sm:p-6">
      <h1 className="text-2xl font-bold text-white">Manager Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <article key={card.label} className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900 to-emerald-950/40 p-5 shadow-lg">
            <p className="text-sm text-slate-300">{card.label}</p>
            <p className="mt-2 text-2xl font-bold text-white">{card.value}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default ManagerDashboardPage
