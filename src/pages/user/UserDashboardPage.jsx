import { useEffect, useState } from 'react'
import BookingCard from '../../components/BookingCard'
import Loader from '../../components/Loader'
import ErrorState from '../../components/ErrorState'
import { getMyBookings } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

function UserDashboardPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setBookings(await getMyBookings())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="space-y-6 rounded-3xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur-sm sm:p-6">
      <section className="rounded-2xl border border-emerald-300/20 bg-gradient-to-r from-slate-900 to-emerald-950/40 p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-white">Welcome, {user?.name || 'Player'}</h1>
        <p className="mt-1 text-sm text-slate-300">Your quick booking overview.</p>
      </section>
      {loading && <Loader label="Loading dashboard..." />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && (
        <div className="grid gap-4 sm:grid-cols-2">
          {bookings.map((booking) => <BookingCard key={booking.id} booking={booking} />)}
        </div>
      )}
    </div>
  )
}

export default UserDashboardPage
