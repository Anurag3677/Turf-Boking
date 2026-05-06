import { useEffect, useState } from 'react'
import BookingCard from '../../components/BookingCard'
import Loader from '../../components/Loader'
import ErrorState from '../../components/ErrorState'
import { getMyBookings } from '../../services/api'

function MyBookingsPage() {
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
    <section className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur-sm sm:p-6">
      <h1 className="text-2xl font-bold text-white">My Bookings</h1>
      {loading && <Loader label="Loading your bookings..." />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && (
        <div className="grid gap-4 sm:grid-cols-2">
          {bookings.length > 0 ? (
            bookings.map((booking) => <BookingCard key={booking.id} booking={booking} />)
          ) : (
            <div className="col-span-full rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-sm text-slate-300">
              No bookings yet. Start by booking your first turf.
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default MyBookingsPage
