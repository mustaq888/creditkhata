import { Navigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

// Wrapper that redirects unauthenticated users to /login
export default function PrivateRoute({ children }) {
  const { currentUser } = useApp()

  if (!currentUser) {
    return <Navigate to="/login" replace />
  }

  return children
}
