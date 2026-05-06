import { useEffect, useState } from 'react'
import { getAllTurfs, updateTurf } from '../../services/api'

function ScheduleManagementPage() {
  const [turfs, setTurfs] = useState([])
  const [selectedTurf, setSelectedTurf] = useState('')
  const [slots, setSlots] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let canceled = false
    const loadTurfs = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await getAllTurfs()
        if (!canceled) {
          setTurfs(data)
          if (data.length > 0) {
            setSelectedTurf(data[0].id)
            setSlots(data[0].slots.join(', '))
          }
        }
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

  const handleTurfChange = (id) => {
    setSelectedTurf(id)
    const selected = turfs.find((turf) => turf.id === id)
    if (selected) setSlots(selected.slots.join(', '))
  }

  const saveSchedule = async () => {
    try {
      const slotArray = slots.split(',').map((slot) => slot.trim()).filter(Boolean)
      const updated = await updateTurf(selectedTurf, { slots: slotArray })
      setTurfs((prev) => prev.map((turf) => (turf.id === updated.id ? updated : turf)))
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to save schedule')
    }
  }

  return (
    <section className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/50 p-4 backdrop-blur-sm sm:p-6">
      <h1 className="text-2xl font-bold text-white">Schedule Management</h1>
      {loading && <div className="text-slate-300">Loading schedule details...</div>}
      {error && <div className="text-red-400">{error}</div>}
      {!loading && !error && (
        <div className="rounded-2xl border border-emerald-300/20 bg-gradient-to-r from-slate-900 to-emerald-950/40 p-5 shadow-sm">
          <label className="mb-2 block text-sm font-medium text-slate-200">Select Turf</label>
          <select value={selectedTurf} onChange={(e) => handleTurfChange(e.target.value)} className="w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white">
            {turfs.map((turf) => (
              <option key={turf.id} value={turf.id} className="text-slate-900">{turf.name}</option>
            ))}
          </select>
          <label className="mb-2 mt-4 block text-sm font-medium text-slate-200">Available Slots (comma separated)</label>
          <textarea value={slots} onChange={(e) => setSlots(e.target.value)} rows={4} className="w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-slate-400" />
          <button onClick={saveSchedule} className="mt-4 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-400">
            Save Availability
          </button>
        </div>
      )}
    </section>
  )
}

export default ScheduleManagementPage
