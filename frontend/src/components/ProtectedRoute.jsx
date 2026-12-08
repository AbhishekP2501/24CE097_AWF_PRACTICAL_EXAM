import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function ProtectedRoute({ children }) {
  const { token } = useAuth()

  return token ? children : <Navigate to="/" replace />
}

export default ProtectedRoute
