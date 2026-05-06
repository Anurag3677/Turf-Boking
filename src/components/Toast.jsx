function Toast({ message, type = 'success' }) {
  const tone =
    type === 'error'
      ? 'border-red-400/40 bg-red-500/20 text-red-100'
      : 'border-emerald-400/40 bg-emerald-500/20 text-emerald-100'

  return (
    <div
      className={`fixed right-4 top-20 z-50 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur ${tone}`}
    >
      {message}
    </div>
  )
}

export default Toast
