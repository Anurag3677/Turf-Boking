import { useEffect, useState } from 'react'
import Toast from '../../components/Toast'
import Loader from '../../components/Loader'
import ErrorState from '../../components/ErrorState'
import { getAllBookings, updateBookingStatus } from '../../services/api'

function BookingRequestsPage() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const loadRequests = async () => {
    setLoading(true)
    setError('')
    try {
      const bookings = await getAllBookings()
      // Use case-insensitive check for status
      setRequests(bookings.filter((booking) => 
        booking.status && booking.status.toLowerCase() === 'pending'
      ))
    } catch (err) {
      setError(err.message || 'Failed to load booking requests')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const handleUpdateStatus = async (id, status) => {
    console.log('Manager action:', { id, status })
    try {
      setToast('Updating status...')
      await updateBookingStatus(id, status)
      console.log('Status update success for ID:', id)
      setRequests((prev) => prev.filter((item) => item.id !== id))
      setToast(`Request ${status === 'Accepted' ? 'approved' : 'rejected'} successfully.`)
      setTimeout(() => setToast(''), 2000)
    } catch (err) {
      console.error('Status update failed:', err)
      const msg = err?.response?.data?.message || err.message || 'Failed to update status'
      setToast('Error: ' + msg)
    }
  }

  return (
    <section className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur-sm sm:p-6">
      {toast && <Toast message={toast} type={toast.includes('Failed') || toast.includes('invalid') ? 'error' : 'success'} />}
      <h1 className="text-2xl font-bold text-white">Booking Requests</h1>
      {loading && <Loader label="Loading booking requests..." />}
      {error && <ErrorState message={error} onRetry={loadRequests} />}
      {!loading && !error && (
        <div className="space-y-4">
          {requests.length > 0 ? (
            requests.map((booking) => (
              <article key={booking.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-sm backdrop-blur">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-white">{booking.turfName}</h3>
                    <p className="text-sm text-slate-300">
                      {booking.userName} | {booking.date} | {booking.slot}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-slate-200">{booking.status}</p>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => handleUpdateStatus(booking.id, 'Accepted')}
                    className="rounded-xl bg-emerald-500 px-3 py-1.5 text-sm text-white hover:bg-emerald-400"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(booking.id, 'Rejected')}
                    className="rounded-xl bg-red-600 px-3 py-1.5 text-sm text-white"
                  >
                    Reject
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-sm text-slate-300">
              No pending booking requests.
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default BookingRequestsPage
