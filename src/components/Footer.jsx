function Footer() {
  return (
    <footer className="mt-10 border-t border-white/10 bg-slate-950 px-4 py-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-5 text-sm text-slate-400 sm:flex-row">
        <div>
          <p className="text-base font-bold text-emerald-400">AV Arena</p>
          <p className="text-xs text-slate-500">Premium Turf Booking System</p>
        </div>
        <div className="flex items-center gap-4">
          <a href="/" className="transition hover:text-white">Home</a>
          <a href="/" className="transition hover:text-white">About</a>
          <a href="/" className="transition hover:text-white">Contact</a>
        </div>
        <div className="flex items-center gap-3 text-lg">
          <span className="transition hover:text-white">◉</span>
          <span className="transition hover:text-white">◎</span>
          <span className="transition hover:text-white">◍</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
