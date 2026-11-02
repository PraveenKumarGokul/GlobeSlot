import { Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import { useAuth } from '../../hooks/useAuth.js'

function GuestOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) {
    const role = (user?.role || user?.user?.role || '').toUpperCase()
    const destinations = {
      SUPER_ADMIN: '/super-admin',
      BUSINESS: '/tenant-admin',
      TENANT_ADMIN: '/tenant-admin',
      STAFF: '/staff',
      CUSTOMER: '/customer'
    }
    return <Navigate to={destinations[role] || '/customer'} replace />
  }
  return children
}

export const authRoutes = (
  <>
    <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
    <Route path="/signup" element={<GuestOnly><SignupPage /></GuestOnly>} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
  </>
)

export default authRoutes
