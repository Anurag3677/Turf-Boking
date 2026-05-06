function InfoCard({ icon, title, subtitle }) {
  return (
    <article className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center shadow-md backdrop-blur transition hover:border-emerald-500/50">
      <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-emerald-500/20 text-2xl">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1 text-sm text-slate-300">{subtitle}</p>
    </article>
  )
}

export default InfoCard
