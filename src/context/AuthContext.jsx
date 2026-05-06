import { createContext, useContext, useMemo, useState } from 'react'
import { loginWithApi } from '../services/api'

const AuthContext = createContext(null)

const KEY = 'turf-auth'

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      const stored = localStorage.getItem(KEY)
      return stored ? JSON.parse(stored) : { user: null, role: null, token: null }
    } catch {
      return { user: null, role: null, token: null }
    }
  })

  const login = async ({ email, role, password }) => {
    const response = await loginWithApi({ email, role, password })
    const next = {
      user: response.user,
      role: response.user.role,
      token: response.token,
    }
    setAuth(next)
    localStorage.setItem(KEY, JSON.stringify(next))
    return next
  }

  const logout = () => {
    const next = { user: null, role: null, token: null }
    setAuth(next)
    localStorage.setItem(KEY, JSON.stringify(next))
  }

  const value = useMemo(
    () => ({
      user: auth.user,
      role: auth.role,
      token: auth.token,
      isAuthenticated: Boolean(auth.user && auth.role),
      login,
      logout,
    }),
    [auth],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
