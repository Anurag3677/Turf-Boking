import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ allowedRole, children }) {
  const { isAuthenticated, role } = useAuth()

  if (!isAuthenticated) return <Navigate to="/auth" replace />
  if (allowedRole && role !== allowedRole) {
    const fallback =
      role === 'manager'
        ? '/manager/dashboard'
        : role === 'admin'
          ? '/admin/dashboard'
          : '/'
    return <Navigate to={fallback} replace />
  }

  return children
}

export default ProtectedRoute
