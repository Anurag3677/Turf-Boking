import { useEffect, useMemo, useState } from 'react'
import TurfCard from '../../components/TurfCard'
import Loader from '../../components/Loader'
import ErrorState from '../../components/ErrorState'
import { getAllTurfs } from '../../services/api'

function TurfListingPage() {
  const [filters, setFilters] = useState({ location: '', date: '', time: '' })
  const [turfs, setTurfs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setTurfs(await getAllTurfs())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(
    () =>
      turfs.filter((turf) => {
        const matchLocation =
          !filters.location ||
          turf.location.toLowerCase().includes(filters.location.toLowerCase())
        const matchTime = !filters.time || turf.slots.includes(filters.time)
        const matchDate = !filters.date || turf.slots.length > 0
        return matchLocation && matchTime && matchDate
      }),
    [turfs, filters],
  )

  return (
    <div className="space-y-6 rounded-3xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur-sm sm:p-6">
      <div className="rounded-2xl border border-emerald-300/20 bg-gradient-to-r from-slate-900 to-emerald-950/40 p-4 shadow-lg">
        <h1 className="text-xl font-bold text-white">Find your turf</h1>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            name="location"
            placeholder="Location"
            className="rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-slate-400"
            onChange={(e) => setFilters((p) => ({ ...p, location: e.target.value }))}
          />
          <input
            name="date"
            type="date"
            className="rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white"
            onChange={(e) => setFilters((p) => ({ ...p, date: e.target.value }))}
          />
          <select
            name="time"
            className="rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white"
            onChange={(e) => setFilters((p) => ({ ...p, time: e.target.value }))}
          >
            <option value="" className="text-slate-900">Any Time</option>
            <option value="06:00 AM" className="text-slate-900">06:00 AM</option>
            <option value="08:00 AM" className="text-slate-900">08:00 AM</option>
            <option value="06:00 PM" className="text-slate-900">06:00 PM</option>
            <option value="09:00 PM" className="text-slate-900">09:00 PM</option>
          </select>
        </div>
      </div>
      {loading && <Loader label="Loading turfs..." />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.length > 0 ? (
            filtered.map((turf) => <TurfCard key={turf.id} turf={turf} />)
          ) : (
            <div className="col-span-full rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-sm text-slate-300">
              No turfs found for selected filters. Try a different location or time.
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default TurfListingPage
