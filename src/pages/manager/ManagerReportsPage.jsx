import { useEffect, useMemo, useState } from 'react'
import Loader from '../../components/Loader'
import ErrorState from '../../components/ErrorState'
import { getAllBookings } from '../../services/api'

function ManagerReportsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setBookings(await getAllBookings())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const stats = useMemo(() => {
    const confirmed = bookings.filter((item) => ['Confirmed', 'Accepted'].includes(item.status)).length
    const pending = bookings.filter((item) => item.status === 'Pending').length
    const totalRevenue = bookings
      .filter((item) => ['Confirmed', 'Accepted'].includes(item.status))
      .reduce((sum, item) => sum + item.amount, 0)

    return [
      { label: 'Total Bookings', value: bookings.length },
      { label: 'Confirmed', value: confirmed },
      { label: 'Pending', value: pending },
      { label: 'Revenue', value: `Rs ${totalRevenue}` },
    ]
  }, [bookings])

  return (
    <section className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur-sm sm:p-6">
      <h1 className="text-2xl font-bold text-white">Manager Reports</h1>
      {loading && <Loader label="Loading reports..." />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error ? (
        <>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((item) => (
              <article key={item.label} className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900 to-emerald-950/40 p-4">
                <p className="text-xs text-slate-400">{item.label}</p>
                <p className="mt-1 text-xl font-bold text-white">{item.value}</p>
              </article>
            ))}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/5 text-slate-300">
                <tr>
                  <th className="px-4 py-3 text-left">Turf</th>
                  <th className="px-4 py-3 text-left">User</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Method</th>
                  <th className="px-4 py-3 text-left">Amount</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((item) => (
                  <tr key={item.id} className="border-t border-white/10 text-slate-200">
                    <td className="px-4 py-3">{item.turfName}</td>
                    <td className="px-4 py-3">{item.userName}</td>
                    <td className="px-4 py-3">{item.date}</td>
                    <td className="px-4 py-3">{item.status}</td>
                    <td className="px-4 py-3 capitalize">{item.paymentMethod}</td>
                    <td className="px-4 py-3">Rs {item.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </section>
  )
}

export default ManagerReportsPage
