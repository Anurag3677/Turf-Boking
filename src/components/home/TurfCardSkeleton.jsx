function TurfCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-white/10 bg-white/5">
      <div className="h-52 w-full bg-slate-700/60" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-2/3 rounded bg-slate-700/60" />
        <div className="h-3 w-1/3 rounded bg-slate-700/60" />
        <div className="h-3 w-1/2 rounded bg-slate-700/60" />
        <div className="h-8 w-24 rounded-full bg-slate-700/60" />
      </div>
    </div>
  )
}

export default TurfCardSkeleton
