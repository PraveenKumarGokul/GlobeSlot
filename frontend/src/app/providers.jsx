import { AuthProvider } from '../context/AuthContext.jsx'
import { ThemeProvider } from '../context/ThemeContext.jsx'
import { NotificationProvider } from '../context/NotificationContext.jsx'
import GlobalTooltip from '../components/common/GlobalTooltip.jsx'

export function AppProviders({ children }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <NotificationProvider>
          {children}
          <GlobalTooltip />
        </NotificationProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default AppProviders
