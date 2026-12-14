import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Réservé aux admins connectés, sinon → page de connexion
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return null
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location }} />
  return children
}

// Réservé aux visiteurs : si déjà connecté → page admin
export function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to="/admin" replace />
  return children
}
