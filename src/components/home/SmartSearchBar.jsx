function SmartSearchBar() {
  return (
    <div className="mx-auto mt-8 w-full max-w-5xl rounded-2xl border border-white/20 bg-white/10 p-4 shadow-2xl backdrop-blur-xl sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          placeholder="Enter location"
          className="rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-slate-300 focus:outline-none"
        />
        <input
          type="date"
          className="rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-sm text-white focus:outline-none [color-scheme:dark]"
        />
        <select className="rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-sm text-white focus:outline-none">
          <option className="text-slate-900">Select time slot</option>
          <option className="text-slate-900">06:00 AM</option>
          <option className="text-slate-900">08:00 AM</option>
          <option className="text-slate-900">06:00 PM</option>
          <option className="text-slate-900">09:00 PM</option>
        </select>
        <button className="rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400">
          Search
        </button>
      </div>
    </div>
  )
}

export default SmartSearchBar
