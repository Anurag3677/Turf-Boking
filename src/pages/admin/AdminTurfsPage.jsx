import { useEffect, useState } from 'react'
import Loader from '../../components/Loader'
import ErrorState from '../../components/ErrorState'
import { getAllTurfs } from '../../services/api'

function AdminTurfsPage() {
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

  return (
    <section className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur-sm sm:p-6">
      <h1 className="text-2xl font-bold text-white">Verify Turfs</h1>
      {loading && <Loader label="Loading turfs..." />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {turfs.map((turf) => (
            <article key={turf.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="font-semibold text-white">{turf.name}</p>
              <p className="text-sm text-slate-300">{turf.location}</p>
              <div className="mt-3 flex gap-2">
                <button className="rounded-xl bg-emerald-500 px-3 py-1.5 text-sm text-white hover:bg-emerald-400">Approve</button>
                <button className="rounded-xl bg-red-600 px-3 py-1.5 text-sm text-white">Suspend</button>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  )
}

export default AdminTurfsPage
