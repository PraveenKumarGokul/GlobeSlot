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
  showSearch,
  searchPlaceholder,
  collapsible = false,
  user,
  onLogout,
  children
}) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem('globeslot_sidebar_collapsed') === 'true'
    } catch {
      return false
    }
  })

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem('globeslot_sidebar_collapsed', String(next))
      } catch {
        void 0
      }
      return next
    })
  }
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
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0C0A15] flex flex-col transition-colors duration-200">
      <div className={`hidden lg:block fixed inset-y-0 left-0 z-30 ${isCollapsed ? 'w-20' : 'w-64'} transition-[width] duration-300 ease-in-out`}>
        <Sidebar
          items={items}
          bottomItems={bottomItems}
          showLogout={showLogout}
          activePath={activePath}
          onLogout={handleLogout}
          isCollapsed={isCollapsed}
          onToggleCollapse={toggleCollapse}
          collapsible={collapsible}
        />
      </div>

      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white dark:bg-[#161426] z-50 shadow-2xl">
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

      <div className={`${isCollapsed ? 'lg:pl-20' : 'lg:pl-64'} flex flex-col flex-1 min-h-screen min-w-0 transition-[padding] duration-300 ease-in-out`}>
        <Header
          title={resolvedTitle}
          breadcrumb={resolvedBreadcrumb}
          roleLabel={roleLabel}
          showSearch={showSearch}
          searchPlaceholder={searchPlaceholder}
          user={defaultUser}
          onLogout={handleLogout}
          onToggleSidebar={() => setIsMobileOpen(!isMobileOpen)}
          profilePath={profilePath}
          tenantNotifications={roleLabel === 'Tenant Admin'}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8 bg-[#F8FAFC] dark:bg-[#0C0A15] overflow-y-auto transition-colors duration-200">
          {children}
        </main>
        <div className="lg:hidden">
          <MobileNavigation items={items} activePath={activePath} />
        </div>
      </div>
    </div>
  )
}
