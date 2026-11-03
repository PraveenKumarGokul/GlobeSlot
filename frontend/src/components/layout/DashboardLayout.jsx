import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Header from './Header.jsx'
import MobileNavigation from './MobileNavigation.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { logoutUser } from '../../lib/utils.js'

export default function DashboardLayout({
  items = [],
  bottomItems,
  showLogout = true,
  activePath,
  title,
  breadcrumb,
  roleLabel = 'Customer Account',
  user,
  onLogout,
  children
}) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const navigate = useNavigate()
  const { user: savedUser } = useAuth()

  const signedInUser = user || savedUser
  const defaultUser = signedInUser
    ? {
        ...signedInUser,
        name: signedInUser.name || signedInUser.fullName || 'Alex Morgan',
        email: signedInUser.email || 'alex.morgan@example.com',
        roleLabel: roleLabel || signedInUser.roleLabel || 'Customer Account',
        accountLabel: roleLabel || signedInUser.accountLabel || signedInUser.roleLabel || 'Customer Account'
      }
    : {
        name: 'Alex Morgan',
        email: 'alex.morgan@example.com',
        roleLabel,
        accountLabel: roleLabel
      }

  const profilePathByRole = {
    'Tenant Admin': '/tenant-admin/profile',
    Staff: '/staff/profile',
    'Super Admin': '/super-admin/profile',
    Admin: '/admin/profile',
    ADMIN: '/admin/profile',
  }
  const profilePath = profilePathByRole[roleLabel] || '/customer/profile'

  const handleLogout = onLogout || (async () => {
    try {
      await logoutUser()
    } catch {
      void 0
    }
    navigate('/login')
  })

  const flattenedItems = items.flatMap((item) => (item.items ? item.items : [item]))
  const currentItem = flattenedItems.find((item) => item.path === activePath)
  const resolvedTitle = title || currentItem?.label || 'Dashboard'
  const resolvedBreadcrumb = breadcrumb !== undefined ? breadcrumb : (roleLabel === "Customer Account" ? null : null)

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <div className="hidden lg:block fixed inset-y-0 left-0 z-30 w-64">
        <Sidebar
          items={items}
          bottomItems={bottomItems}
          showLogout={showLogout}
          activePath={activePath}
          onLogout={handleLogout}
        />
      </div>

      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white z-50 shadow-2xl">
            <Sidebar
              items={items}
              bottomItems={bottomItems}
              showLogout={showLogout}
              activePath={activePath}
              onItemClick={() => setIsMobileOpen(false)}
              onLogout={() => {
                setIsMobileOpen(false)
                handleLogout()
              }}
            />
          </div>
        </div>
      )}

      <div className="lg:pl-64 flex flex-col flex-1 min-h-screen min-w-0">
        <Header
          title={resolvedTitle}
          breadcrumb={resolvedBreadcrumb}
          roleLabel={roleLabel}
          user={defaultUser}
          onLogout={handleLogout}
          onToggleSidebar={() => setIsMobileOpen(!isMobileOpen)}
          profilePath={profilePath}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8 bg-[#F8FAFC] overflow-y-auto">
          {children}
        </main>
        <div className="lg:hidden">
          <MobileNavigation items={items} activePath={activePath} />
        </div>
      </div>
    </div>
  )
}
