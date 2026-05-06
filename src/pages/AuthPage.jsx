import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function AuthPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!form.email.includes('@') || form.password.length < 6) {
      setError('Enter a valid email and password with at least 6 characters.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await login(form)
      if (form.role === 'manager') navigate('/manager/dashboard')
      else if (form.role === 'admin') navigate('/admin/dashboard')
      else navigate('/dashboard')
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-emerald-300/20 bg-slate-900/70 p-4 shadow-[0_20px_80px_-30px_rgba(16,185,129,0.45)] backdrop-blur sm:p-8">
      <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-md rounded-2xl border border-white/10 bg-black/30 p-6 shadow-xl backdrop-blur">
      <h1 className="text-2xl font-bold text-white">Login / Signup</h1>
      <p className="mt-1 text-sm text-slate-300">Choose your role and continue.</p>
      <form className="mt-5 space-y-4" onSubmit={onSubmit}>
        <input name="name" placeholder="Full Name" className="w-full rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none" onChange={onChange} />
        <input name="email" type="email" placeholder="Email" className="w-full rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none" onChange={onChange} required />
        <input name="password" type="password" placeholder="Password" className="w-full rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none" onChange={onChange} required />
        <div>
          <p className="mb-2 text-sm font-medium text-slate-200">Login as</p>
          <div className="grid grid-cols-3 gap-2">
            <label className={`cursor-pointer rounded-xl border px-3 py-2 text-center text-sm ${form.role === 'user' ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200' : 'border-white/20 text-slate-300'}`}>
              <input type="radio" name="role" value="user" className="hidden" checked={form.role === 'user'} onChange={onChange} />
              User
            </label>
            <label className={`cursor-pointer rounded-xl border px-3 py-2 text-center text-sm ${form.role === 'manager' ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200' : 'border-white/20 text-slate-300'}`}>
              <input type="radio" name="role" value="manager" className="hidden" checked={form.role === 'manager'} onChange={onChange} />
              Manager
            </label>
            <label className={`cursor-pointer rounded-xl border px-3 py-2 text-center text-sm ${form.role === 'admin' ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200' : 'border-white/20 text-slate-300'}`}>
              <input type="radio" name="role" value="admin" className="hidden" checked={form.role === 'admin'} onChange={onChange} />
              Admin
            </label>
          </div>
        </div>
        {error && <p className="text-sm text-red-300">{error}</p>}
        <button disabled={loading} className="w-full rounded-xl bg-emerald-500 px-4 py-3 font-semibold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? 'Signing in...' : 'Continue'}
        </button>
      </form>
      </div>
    </div>
  )
}

export default AuthPage
