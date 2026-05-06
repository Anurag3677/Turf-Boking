function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
      <p className="text-red-700">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-3 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white">
          Try Again
        </button>
      )}
    </div>
  )
}

export default ErrorState
