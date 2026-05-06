function BookingCard({ booking }) {
  const status = booking.status?.toLowerCase() || ''
  const statusStyle =
    ['confirmed', 'accepted'].includes(status)
      ? 'bg-emerald-100 text-emerald-700'
      : ['cancelled', 'rejected'].includes(status)
        ? 'bg-red-100 text-red-700'
        : 'bg-amber-100 text-amber-700'

  return (
    <article className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-sm backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">{booking.turfName}</h3>
          <p className="text-sm text-slate-300">{booking.date} | {booking.slot}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle}`}>{booking.status}</span>
      </div>
    </article>
  )
}

export default BookingCard
