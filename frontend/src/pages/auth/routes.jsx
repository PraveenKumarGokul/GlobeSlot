import { Navigate, Route } from 'react-router-dom'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import ContactAdminPage from './pages/ContactAdminPage.jsx'
import GuestOnly from './components/GuestOnly.jsx'

export const authRoutes = (
  <>
    <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
    <Route path="/signup" element={<GuestOnly><SignupPage /></GuestOnly>} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
    <Route path="/contact-us" element={<ContactAdminPage />} />
    <Route path="/contact-admin" element={<Navigate to="/contact-us" replace />} />
  </>
)

export default authRoutes
