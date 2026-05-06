import { Link } from 'react-router-dom'

function TurfCard({ turf }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-sm backdrop-blur transition hover:-translate-y-1 hover:shadow-[0_14px_30px_-12px_rgba(16,185,129,0.6)]">
      <img src={turf.image} alt={turf.name} className="h-48 w-full object-cover" />
      <div className="space-y-3 p-4">
        <h3 className="text-lg font-semibold text-white">{turf.name}</h3>
        <p className="text-sm text-slate-300">{turf.location}</p>
        <div className="flex items-center justify-between">
          <p className="font-semibold text-emerald-300">Rs {turf.price}/hour</p>
          <Link to={`/turfs/${turf.id}`} className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-400">
            View Details
          </Link>
        </div>
      </div>
    </article>
  )
}

export default TurfCard
