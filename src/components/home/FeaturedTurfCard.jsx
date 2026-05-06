import { Link } from 'react-router-dom'

function FeaturedTurfCard({ turf }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-lg backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-emerald-500/20">
      <img src={turf.image} alt={turf.name} className="h-52 w-full object-cover transition duration-500 group-hover:scale-105" />
      <div className="space-y-3 p-4">
        <h3 className="text-lg font-semibold text-white">{turf.name}</h3>
        <p className="text-sm text-slate-300">{turf.location}</p>
        <div className="flex items-center gap-1 text-amber-300">
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span className="text-slate-400">★</span>
          <span className="ml-1 text-xs text-slate-400">(4.0)</span>
        </div>
        <div className="flex items-center justify-between">
          <p className="font-semibold text-emerald-300">Rs {turf.price}/hour</p>
          <Link to={`/booking/${turf.id}`} className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-400">
            Book Now
          </Link>
        </div>
      </div>
    </article>
  )
}

export default FeaturedTurfCard
