import { useEffect, useState } from 'react'
import Loader from '../../components/Loader'
import ErrorState from '../../components/ErrorState'
import { getAllUsers } from '../../services/api'

function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setUsers(await getAllUsers())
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
      <h1 className="text-2xl font-bold text-white">Manage Users</h1>
      {loading && <Loader label="Loading users..." />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error ? (
        <div className="space-y-3">
          {users.map((user) => (
            <article key={user.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
              <div>
                <p className="font-semibold text-white">{user.name}</p>
                <p className="text-sm text-slate-300">{user.email}</p>
              </div>
              <span className="rounded-full border border-white/20 px-3 py-1 text-xs text-slate-200">
                {user.role}
              </span>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  )
}

export default AdminUsersPage
