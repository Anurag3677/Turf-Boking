import { useEffect, useState } from 'react'
import { createTurf, deleteTurf, getAllTurfs, updateTurf } from '../../services/api'
import Toast from '../../components/Toast'

function ManageTurfsPage() {
  const [turfs, setTurfs] = useState([])
  const [form, setForm] = useState({ name: '', location: '', price: '' })
  const [editing, setEditing] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', location: '', price: '' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState({ message: '', type: 'success' })

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast({ message: '', type: 'success' }), 3000)
  }

  useEffect(() => {
    let canceled = false
    const loadTurfs = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await getAllTurfs()
        if (!canceled) setTurfs(data)
      } catch (err) {
        if (!canceled) setError(err.message || 'Failed to load turfs')
      } finally {
        if (!canceled) setLoading(false)
      }
    }
    loadTurfs()
    return () => {
      canceled = true
    }
  }, [])

  const addTurf = async (e) => {
    e.preventDefault()
    if (!form.name || !form.location || !form.price) {
      showToast('All fields are required.', 'error')
      return
    }
    const price = Number(form.price)
    if (isNaN(price) || price <= 0) {
      showToast('Please enter a valid price.', 'error')
      return
    }

    try {
      const newTurf = await createTurf({
        name: form.name,
        location: form.location,
        price,
        image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
        description: 'Newly added turf by manager.',
        slots: ['06:00 AM', '08:00 AM', '06:00 PM', '08:00 PM'],
      })
      setTurfs((prev) => [newTurf, ...prev])
      setForm({ name: '', location: '', price: '' })
      showToast('Turf added successfully.')
    } catch (err) {
      showToast(err.message || 'Failed to add turf', 'error')
    }
  }

  const startEdit = (turf) => {
    setEditing(turf)
    setEditForm({ name: turf.name, location: turf.location, price: turf.price })
  }

  const cancelEdit = () => {
    setEditing(null)
    setEditForm({ name: '', location: '', price: '' })
  }

  const saveEdit = async () => {
    if (!editing || !editForm.name || !editForm.location || !editForm.price) return
    const price = Number(editForm.price)
    if (isNaN(price) || price <= 0) {
      showToast('Please enter a valid price.', 'error')
      return
    }

    try {
      const updated = await updateTurf(editing.id, {
        name: editForm.name,
        location: editForm.location,
        price,
      })
      setTurfs((prev) => prev.map((turf) => (turf.id === updated.id ? updated : turf)))
      cancelEdit()
      showToast('Turf updated successfully.')
    } catch (err) {
      showToast(err.message || 'Failed to save turf changes', 'error')
    }
  }

  const removeTurf = async (id) => {
    if (!window.confirm('Are you sure you want to delete this turf?')) return
    try {
      await deleteTurf(id)
      setTurfs((prev) => prev.filter((t) => t.id !== id))
      showToast('Turf deleted successfully.')
    } catch (err) {
      showToast(err.message || 'Failed to delete turf', 'error')
    }
  }

  return (
    <section className="space-y-6 rounded-3xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur-sm sm:p-6">
      {toast.message && <Toast message={toast.message} type={toast.type} />}
      <h1 className="text-2xl font-bold text-white">Manage Turfs</h1>
      <form onSubmit={addTurf} className="grid gap-3 rounded-2xl border border-emerald-300/20 bg-gradient-to-r from-slate-900 to-emerald-950/40 p-4 sm:grid-cols-4">
        <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Turf Name" className="rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-slate-400" />
        <input value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} placeholder="Location" className="rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-slate-400" />
        <input value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} placeholder="Price/hour" className="rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-slate-400" />
        <button className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-400">Add Turf</button>
      </form>
      {loading && <div className="text-slate-300">Loading turfs...</div>}
      {error && <div className="text-red-400">{error}</div>}
      <div className="space-y-3">
        {turfs.map((turf) => (
          <article key={turf.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-sm backdrop-blur">
            {editing?.id === turf.id ? (
              <div className="space-y-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">Turf Name</label>
                  <input
                    value={editForm.name}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">Location</label>
                  <input
                    value={editForm.location}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, location: e.target.value }))}
                    className="w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">Price/hour</label>
                  <input
                    value={editForm.price}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, price: e.target.value }))}
                    className="w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={saveEdit} className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-400">
                    Save Changes
                  </button>
                  <button onClick={cancelEdit} className="rounded-xl border border-white/20 px-4 py-2 text-sm text-slate-200 hover:bg-white/10">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-white">{turf.name}</h3>
                  <p className="text-sm text-slate-300">{turf.location} - Rs {turf.price}/hour</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(turf)} className="rounded-xl border border-white/20 px-3 py-1.5 text-sm text-slate-200 hover:bg-white/10">
                    Edit
                  </button>
                  <button onClick={() => removeTurf(turf.id)} className="rounded-xl bg-red-600 px-3 py-1.5 text-sm text-white">
                    Delete
                  </button>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

export default ManageTurfsPage
