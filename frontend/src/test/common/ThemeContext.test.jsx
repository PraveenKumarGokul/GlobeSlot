import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react'
import { ThemeProvider, useThemeContext } from '../../context/ThemeContext.jsx'
import { AuthProvider } from '../../context/AuthContext.jsx'
import Header from '../../components/layout/Header.jsx'
import SuperAdminLayout from '../../layouts/SuperAdminLayout.jsx'
import AdminLayout from '../../layouts/AdminLayout.jsx'
import TenantAdminLayout from '../../layouts/TenantAdminLayout.jsx'
import StaffLayout from '../../layouts/StaffLayout.jsx'
import CustomerLayout from '../../layouts/CustomerLayout.jsx'
import { MemoryRouter } from 'react-router-dom'
import { apiClient } from '../../lib/utils.js'

function ThemeConsumer() {
  const { theme, toggleTheme, setTheme, isDark } = useThemeContext()
  return (
    <div>
      <span data-testid="current-theme">{theme}</span>
      <span data-testid="is-dark">{String(isDark)}</span>
      <button data-testid="toggle-btn" onClick={toggleTheme}>Toggle</button>
      <button data-testid="set-dark-btn" onClick={() => setTheme('dark')}>Set Dark</button>
      <button data-testid="set-light-btn" onClick={() => setTheme('light')}>Set Light</button>
    </div>
  )
}

describe('Theme Context and Management', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
    document.documentElement.removeAttribute('data-theme')
    document.body.className = ''
    document.body.removeAttribute('data-theme')
    vi.restoreAllMocks()
  })

  afterEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
    document.documentElement.removeAttribute('data-theme')
    document.body.className = ''
    document.body.removeAttribute('data-theme')
    vi.restoreAllMocks()
  })

  it('defaults to light theme when no user is logged in and no preference exists', () => {
    render(
      <AuthProvider>
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>
      </AuthProvider>
    )

    expect(screen.getByTestId('current-theme').textContent).toBe('light')
    expect(screen.getByTestId('is-dark').textContent).toBe('false')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })

  it('toggles theme and applies dark classes immediately', () => {
    const userA = { id: 'usr-101', email: 'user101@example.com' }
    localStorage.setItem('globeslot_user', JSON.stringify(userA))

    render(
      <AuthProvider>
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>
      </AuthProvider>
    )

    expect(screen.getByTestId('current-theme').textContent).toBe('light')

    act(() => {
      fireEvent.click(screen.getByTestId('toggle-btn'))
    })

    expect(screen.getByTestId('current-theme').textContent).toBe('dark')
    expect(screen.getByTestId('is-dark').textContent).toBe('true')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(localStorage.getItem('globeslot_theme_usr-101')).toBe('dark')
  })

  it('maintains independent theme preferences for different users on the same device', () => {
    const userA = { id: 'usr-alice', email: 'alice@example.com' }
    const userB = { id: 'usr-bob', email: 'bob@example.com' }

    localStorage.setItem('globeslot_user', JSON.stringify(userA))
    localStorage.setItem('globeslot_theme_usr-alice', 'dark')

    const { unmount } = render(
      <AuthProvider>
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>
      </AuthProvider>
    )

    expect(screen.getByTestId('current-theme').textContent).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    unmount()

    localStorage.setItem('globeslot_user', JSON.stringify(userB))

    render(
      <AuthProvider>
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>
      </AuthProvider>
    )

    expect(screen.getByTestId('current-theme').textContent).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('globeslot_theme_usr-alice')).toBe('dark')
  })

  it('resets theme to light on logout so previous preference is never carried over', () => {
    const userA = { id: 'usr-carol', email: 'carol@example.com' }
    localStorage.setItem('globeslot_user', JSON.stringify(userA))
    localStorage.setItem('globeslot_theme_usr-carol', 'dark')

    render(
      <AuthProvider>
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>
      </AuthProvider>
    )

    expect(screen.getByTestId('current-theme').textContent).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    act(() => {
      localStorage.removeItem('globeslot_user')
      localStorage.removeItem('globeslot_token')
      window.dispatchEvent(new Event('auth:unauthorized'))
    })

    expect(screen.getByTestId('current-theme').textContent).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('renders theme switcher in Header with appropriate icon and toggles theme on click', () => {
    const user = { id: 'usr-staff', name: 'John Doe', role: 'STAFF' }
    localStorage.setItem('globeslot_user', JSON.stringify(user))

    render(
      <MemoryRouter>
        <AuthProvider>
          <ThemeProvider>
            <Header title="Staff Dashboard" user={user} />
          </ThemeProvider>
        </AuthProvider>
      </MemoryRouter>
    )

    const toggleButton = screen.getByLabelText(/switch to dark theme/i)
    expect(toggleButton).toBeInTheDocument()

    act(() => {
      fireEvent.click(toggleButton)
    })

    expect(screen.getByLabelText(/switch to light theme/i)).toBeInTheDocument()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('globeslot_theme_usr-staff')).toBe('dark')

    act(() => {
      fireEvent.click(screen.getByLabelText(/switch to light theme/i))
    })

    expect(screen.getByLabelText(/switch to dark theme/i)).toBeInTheDocument()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('globeslot_theme_usr-staff')).toBe('light')
  })

  it('synchronizes theme with remote backend API on user login and preference updates', async () => {
    const user = { id: 'usr-sync', email: 'sync@example.com', role: 'CUSTOMER' }
    localStorage.setItem('globeslot_user', JSON.stringify(user))
    localStorage.setItem('globeslot_token', 'mock-token-xyz')

    const getSpy = vi.spyOn(apiClient, 'get').mockResolvedValueOnce({
      data: { theme: 'dark' }
    })
    const putSpy = vi.spyOn(apiClient, 'put').mockResolvedValue({
      data: { success: true, theme: 'light' }
    })

    render(
      <AuthProvider>
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('current-theme').textContent).toBe('dark')
    })
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(getSpy).toHaveBeenCalledWith('/profile/theme', expect.any(Object))

    act(() => {
      fireEvent.click(screen.getByTestId('set-light-btn'))
    })

    expect(screen.getByTestId('current-theme').textContent).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(putSpy).toHaveBeenCalledWith('/profile/theme', { theme: 'light' }, expect.any(Object))
  })

  it('handles backend API errors gracefully by using user-scoped local fallback', async () => {
    const user = { id: 'usr-err', email: 'err@example.com', role: 'ADMIN' }
    localStorage.setItem('globeslot_user', JSON.stringify(user))
    localStorage.setItem('globeslot_token', 'mock-token-err')

    vi.spyOn(apiClient, 'get').mockRejectedValueOnce(new Error('Network error'))
    vi.spyOn(apiClient, 'put').mockRejectedValueOnce(new Error('Server unavailable'))

    render(
      <AuthProvider>
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>
      </AuthProvider>
    )

    expect(screen.getByTestId('current-theme').textContent).toBe('light')

    act(() => {
      fireEvent.click(screen.getByTestId('toggle-btn'))
    })

    expect(screen.getByTestId('current-theme').textContent).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('globeslot_theme_usr-err')).toBe('dark')
  })

  it('renders theme switcher in Super Admin Layout header and toggles theme', () => {
    const user = { id: 'sa-1', name: 'Alex Super', role: 'SUPER_ADMIN' }
    localStorage.setItem('globeslot_user', JSON.stringify(user))

    render(
      <MemoryRouter>
        <AuthProvider>
          <ThemeProvider>
            <SuperAdminLayout user={user} />
          </ThemeProvider>
        </AuthProvider>
      </MemoryRouter>
    )

    const toggleBtn = screen.getByLabelText(/switch to dark theme/i)
    expect(toggleBtn).toBeInTheDocument()

    act(() => {
      fireEvent.click(toggleBtn)
    })

    expect(screen.getByLabelText(/switch to light theme/i)).toBeInTheDocument()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('renders theme switcher in Admin Layout header and toggles theme', () => {
    const user = { id: 'adm-1', name: 'Bob Admin', role: 'ADMIN' }
    localStorage.setItem('globeslot_user', JSON.stringify(user))

    render(
      <MemoryRouter>
        <AuthProvider>
          <ThemeProvider>
            <AdminLayout user={user} />
          </ThemeProvider>
        </AuthProvider>
      </MemoryRouter>
    )

    const toggleBtn = screen.getByLabelText(/switch to dark theme/i)
    expect(toggleBtn).toBeInTheDocument()

    act(() => {
      fireEvent.click(toggleBtn)
    })

    expect(screen.getByLabelText(/switch to light theme/i)).toBeInTheDocument()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('renders theme switcher in Tenant Admin Layout header and toggles theme', () => {
    const user = { id: 'ta-1', name: 'Tenant Lead', role: 'BUSINESS' }
    localStorage.setItem('globeslot_user', JSON.stringify(user))

    render(
      <MemoryRouter>
        <AuthProvider>
          <ThemeProvider>
            <TenantAdminLayout user={user} />
          </ThemeProvider>
        </AuthProvider>
      </MemoryRouter>
    )

    const toggleBtn = screen.getByLabelText(/switch to dark theme/i)
    expect(toggleBtn).toBeInTheDocument()

    act(() => {
      fireEvent.click(toggleBtn)
    })

    expect(screen.getByLabelText(/switch to light theme/i)).toBeInTheDocument()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('renders theme switcher in Staff Layout header and toggles theme', () => {
    const user = { id: 'stf-1', name: 'Staff Member', role: 'STAFF' }
    localStorage.setItem('globeslot_user', JSON.stringify(user))

    render(
      <MemoryRouter>
        <AuthProvider>
          <ThemeProvider>
            <StaffLayout user={user} />
          </ThemeProvider>
        </AuthProvider>
      </MemoryRouter>
    )

    const toggleBtn = screen.getByLabelText(/switch to dark theme/i)
    expect(toggleBtn).toBeInTheDocument()

    act(() => {
      fireEvent.click(toggleBtn)
    })

    expect(screen.getByLabelText(/switch to light theme/i)).toBeInTheDocument()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('renders theme switcher in Customer Layout header and toggles theme', () => {
    const user = { id: 'cust-1', name: 'Customer User', role: 'CUSTOMER' }
    localStorage.setItem('globeslot_user', JSON.stringify(user))

    render(
      <MemoryRouter>
        <AuthProvider>
          <ThemeProvider>
            <CustomerLayout user={user} />
          </ThemeProvider>
        </AuthProvider>
      </MemoryRouter>
    )

    const toggleBtn = screen.getByLabelText(/switch to dark theme/i)
    expect(toggleBtn).toBeInTheDocument()

    act(() => {
      fireEvent.click(toggleBtn)
    })

    expect(screen.getByLabelText(/switch to light theme/i)).toBeInTheDocument()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})
