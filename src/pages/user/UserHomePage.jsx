import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import SmartSearchBar from '../../components/home/SmartSearchBar'
import FeaturedTurfCard from '../../components/home/FeaturedTurfCard'
import TurfCardSkeleton from '../../components/home/TurfCardSkeleton'
import InfoCard from '../../components/home/InfoCard'
import { getAllTurfs } from '../../services/api'

function UserHomePage() {
  const [loadingCards, setLoadingCards] = useState(true)
  const [turfs, setTurfs] = useState([])
  const [turfsLoading, setTurfsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoadingCards(false), 900)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const data = await getAllTurfs()
        if (!cancelled) setTurfs(data.slice(0, 3))
      } catch {
        if (!cancelled) setTurfs([])
      } finally {
        if (!cancelled) setTurfsLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const whyChooseItems = [
    { icon: '⚡', title: 'Easy Booking', subtitle: 'Reserve your turf in under a minute.' },
    { icon: '🟢', title: 'Real-time Availability', subtitle: 'Live slot updates, always accurate.' },
    { icon: '📍', title: 'Multiple Locations', subtitle: 'Play at premium venues near you.' },
    { icon: '👟', title: 'Hassle-free Confirmation', subtitle: 'Book instantly without extra checkout steps.' },
  ]

  const stepItems = [
    { icon: '🔎', title: 'Search Turf', subtitle: 'Pick location, date, and slot.' },
    { icon: '🕒', title: 'Select Slot', subtitle: 'Choose your preferred playing time.' },
    { icon: '⚽', title: 'Book & Play', subtitle: 'Confirm instantly and hit the field.' },
  ]

  return (
    <div className="space-y-16 pb-10">
      <section
        className="relative min-h-[86vh] overflow-hidden rounded-3xl border border-emerald-300/20 bg-slate-950 p-6 shadow-[0_20px_80px_-30px_rgba(16,185,129,0.5)] sm:p-10"
        style={{
          backgroundImage:
            'linear-gradient(120deg, rgba(2,6,23,0.9), rgba(6,78,59,0.7)), url(https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1800&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="relative z-10 flex min-h-[70vh] flex-col justify-center">
          <div className="animate-fade-up max-w-3xl">
            <p className="mb-3 inline-flex rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-200">
              AV Arena - Turf Booking System
            </p>
            <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-6xl">
              Book Your Game. Anytime. Anywhere.
            </h1>
            <p className="mt-4 max-w-2xl text-base text-slate-200 sm:text-lg">
              AV Arena makes turf booking fast, easy, and reliable.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/booking/1" className="rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400">
                Book Now
              </Link>
              <Link to="/turfs" className="rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur hover:bg-white/20">
                Explore Turfs
              </Link>
            </div>
          </div>
          <SmartSearchBar />
        </div>
      </section>

      <section className="rounded-3xl border border-emerald-300/15 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 p-6 shadow-2xl sm:p-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Featured Turfs</h2>
          <Link to="/turfs" className="text-sm font-semibold text-emerald-300">
            View all
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loadingCards || turfsLoading
            ? Array.from({ length: 3 }).map((_, idx) => <TurfCardSkeleton key={idx} />)
            : turfs.map((turf) => <FeaturedTurfCard key={turf.id} turf={turf} />)}
        </div>
      </section>

      <section className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-sm sm:p-8">
        <h2 className="text-center text-2xl font-bold text-white">Why Choose AV Arena</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {whyChooseItems.map((item) => (
            <InfoCard key={item.title} icon={item.icon} title={item.title} subtitle={item.subtitle} />
          ))}
        </div>
      </section>

      <section className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-sm sm:p-8">
        <h2 className="text-center text-2xl font-bold text-white">How It Works</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {stepItems.map((step) => (
            <InfoCard key={step.title} icon={step.icon} title={step.title} subtitle={step.subtitle} />
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-emerald-400/20 bg-gradient-to-r from-emerald-600/20 to-slate-900 p-8 text-center shadow-xl">
        <h2 className="text-3xl font-bold text-white">Ready to Play?</h2>
        <p className="mt-2 text-sm text-slate-200">Join thousands of players booking with AV Arena daily.</p>
        <Link to="/turfs" className="mt-5 inline-flex rounded-full bg-emerald-500 px-7 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400">
          Book Your Turf Now
        </Link>
      </section>
    </div>
  )
}

export default UserHomePage
