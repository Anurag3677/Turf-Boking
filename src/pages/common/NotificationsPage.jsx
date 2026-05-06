import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getNotificationsByRole } from '../../services/api'
import Loader from '../../components/Loader'
import ErrorState from '../../components/ErrorState'

function NotificationsPage() {
  const { role } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setItems(await getNotificationsByRole(role))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (role) load()
  }, [role])

  return (
    <section className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur-sm sm:p-6">
      <h1 className="text-2xl font-bold text-white">Notifications</h1>
      {loading && <Loader label="Loading notifications..." />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && items.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-slate-300">
          No notifications available right now.
        </div>
      ) : null}
      {!loading && !error && items.length > 0 ? (
        <div className="space-y-3">
          {items.map((item) => (
            <article key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-white">{item.title}</h3>
                <span className="text-xs text-slate-400">{item.time}</span>
              </div>
              <p className="mt-1 text-sm text-slate-300">{item.message}</p>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  )
}

export default NotificationsPage
