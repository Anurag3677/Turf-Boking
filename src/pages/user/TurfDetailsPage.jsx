import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Loader from '../../components/Loader'
import ErrorState from '../../components/ErrorState'
import { getTurfById } from '../../services/api'

function TurfDetailsPage() {
  const { id } = useParams()
  const [turf, setTurf] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setTurf(await getTurfById(id))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [id])

  if (loading) return <Loader label="Loading turf details..." />
  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <section className="grid gap-6 rounded-2xl bg-white p-6 shadow-sm lg:grid-cols-2">
      <img src={turf.image} alt={turf.name} className="h-80 w-full rounded-2xl object-cover" />
      <div className="space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">{turf.name}</h1>
        <p className="text-sm text-slate-600">{turf.location}</p>
        <p className="text-slate-700">{turf.description}</p>
        <p className="text-xl font-semibold text-emerald-700">Rs {turf.price}/hour</p>
        <div>
          <h3 className="text-sm font-semibold text-slate-800">Available slots</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {turf.slots.map((slot) => (
              <span key={slot} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{slot}</span>
            ))}
          </div>
        </div>
        <Link to={`/booking/${turf.id}`} className="inline-flex rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700">
          Book Now
        </Link>
      </div>
    </section>
  )
}

export default TurfDetailsPage
