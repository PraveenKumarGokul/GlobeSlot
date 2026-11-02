import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Globe,
  LogOut,
  Building2,
  Users,
  Calendar,
  Clock,
  DollarSign,
  TrendingUp,
  UserCheck,
  Star,
  Plus,
  RefreshCw
} from 'lucide-react'
import { logoutUser } from '../../lib/utils.js'

export default function DashboardPage({ defaultRole }) {
  const navigate = useNavigate()
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('globeslot_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [selectedRole, setSelectedRole] = useState(null)

  const storedRole = (() => {
    if (currentUser?.role) {
      if (currentUser.role === 'BUSINESS' || currentUser.role === 'TENANT_ADMIN') return 'TENANT_ADMIN'
      return currentUser.role
    }
    return 'CUSTOMER'
  })()

  const activeRole = selectedRole || defaultRole || storedRole

  const handleLogout = async () => {
    try {
      await logoutUser()
    } catch {
      void 0
    }
    setCurrentUser(null)
    navigate('/login')
  }

  const roleMeta = {
    SUPER_ADMIN: {
      title: 'Super Admin Console',
      badge: 'Super Admin',
      badgeClass: 'bg-purple-100 text-purple-700 border-purple-200',
      description: 'Global system overview, multi-tenant monitoring, and platform health'
    },
    TENANT_ADMIN: {
      title: 'Tenant Admin Workspace',
      badge: 'Tenant Admin',
      badgeClass: 'bg-blue-100 text-blue-700 border-blue-200',
      description: 'Manage branches, staff rosters, services, and incoming client bookings'
    },
    STAFF: {
      title: 'Staff Portal',
      badge: 'Staff Member',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
      description: 'View assigned appointments, manage working hours, and update client statuses'
    },
    CUSTOMER: {
      title: 'Customer Dashboard',
      badge: 'Customer',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      description: 'Review upcoming bookings, browse available services, and track visits'
    }
  }

  const currentMeta = roleMeta[activeRole] || roleMeta.CUSTOMER

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900">
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200/80 shadow-2xs backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xs">
                <Globe className="w-4.5 h-4.5" />
              </div>
              <span className="text-lg font-bold text-slate-900 tracking-tight">Globeslot</span>
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-xs sm:text-sm font-semibold text-slate-600">Dashboard</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden sm:flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200/60">
              {[
                { id: 'SUPER_ADMIN', label: 'Super Admin' },
                { id: 'TENANT_ADMIN', label: 'Tenant Admin' },
                { id: 'STAFF', label: 'Staff' },
                { id: 'CUSTOMER', label: 'Customer' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedRole(tab.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    activeRole === tab.id
                      ? 'bg-white text-blue-600 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${currentMeta.badgeClass}`}>
                {currentMeta.badge}
              </span>

              <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-200">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-semibold flex items-center justify-center text-xs shadow-2xs">
                  {currentUser?.name ? currentUser.name.slice(0, 2).toUpperCase() : 'GS'}
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-bold text-slate-900 leading-tight">
                    {currentUser?.name || 'Authorized User'}
                  </span>
                  <span className="text-[10px] text-slate-500 leading-tight">
                    {currentUser?.email || 'user@globeslot.com'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="sm:hidden px-4 py-2 border-t border-slate-100 flex items-center gap-1 overflow-x-auto">
          {[
            { id: 'SUPER_ADMIN', label: 'Super Admin' },
            { id: 'TENANT_ADMIN', label: 'Tenant Admin' },
            { id: 'STAFF', label: 'Staff' },
            { id: 'CUSTOMER', label: 'Customer' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedRole(tab.id)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                activeRole === tab.id
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {currentMeta.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {currentMeta.description}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer"
            >
              Back to Home
            </Link>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-blue-600 text-white hover:bg-blue-700 shadow-xs shadow-blue-600/30 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Live Updates</span>
            </button>
          </div>
        </div>

        {activeRole === 'SUPER_ADMIN' && <SuperAdminDashboardView />}
        {activeRole === 'TENANT_ADMIN' && <TenantAdminDashboardView />}
        {activeRole === 'STAFF' && <StaffDashboardView />}
        {activeRole === 'CUSTOMER' && <CustomerDashboardView />}
      </main>
    </div>
  )
}

function SuperAdminDashboardView() {
  const stats = [
    { title: 'Total Tenants', value: '148', change: '+14% this month', icon: Building2, color: 'text-purple-600 bg-purple-50' },
    { title: 'Registered Users', value: '31,840', change: '+22% growth', icon: Users, color: 'text-blue-600 bg-blue-50' },
    { title: 'Platform Bookings', value: '194,520', change: '99.9% success', icon: Calendar, color: 'text-emerald-600 bg-emerald-50' },
    { title: 'Monthly Volume', value: '$142,800', change: '+16.5% MRR', icon: DollarSign, color: 'text-indigo-600 bg-indigo-50' }
  ]

  const tenants = [
    { name: 'Apex Dental Care', type: 'Clinic', branches: 4, staff: 26, status: 'Active', volume: '1,420/mo' },
    { name: 'Elysian Salon & Spa', type: 'Salon', branches: 2, staff: 14, status: 'Active', volume: '980/mo' },
    { name: 'City Central Health', type: 'Hospital', branches: 6, staff: 72, status: 'Active', volume: '4,100/mo' },
    { name: 'Luxe Grooming Studio', type: 'Salon', branches: 1, staff: 8, status: 'Onboarding', volume: '120/mo' }
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.title} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{s.title}</span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight">{s.value}</span>
                <p className="text-[11px] font-medium text-emerald-600 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>{s.change}</span>
                </p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Registered Platform Tenants</h2>
              <p className="text-xs text-slate-500">Live operational status across managed accounts</p>
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Tenant</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Business Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Branches</th>
                  <th className="py-3 px-4">Staff</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Volume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tenants.map((t) => (
                  <tr key={t.name} className="hover:bg-slate-50/50">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{t.name}</td>
                    <td className="py-3.5 px-4 text-slate-600">{t.type}</td>
                    <td className="py-3.5 px-4 text-slate-600">{t.branches}</td>
                    <td className="py-3.5 px-4 text-slate-600">{t.staff}</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        t.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium text-slate-700">{t.volume}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-1">System Health & Telemetry</h2>
            <p className="text-xs text-slate-500 mb-4">Infrastructure services monitoring</p>

            <div className="space-y-3">
              {[
                { name: 'Neon PostgreSQL DB', status: 'Optimal', ping: '38ms', color: 'bg-emerald-500' },
                { name: 'Firebase Authentication', status: 'Operational', ping: '12ms', color: 'bg-emerald-500' },
                { name: 'Email Dispatch Gateway', status: 'Operational', ping: '54ms', color: 'bg-emerald-500' },
                { name: 'Realtime WebSocket Sync', status: 'Operational', ping: '18ms', color: 'bg-emerald-500' }
              ].map((item) => (
                <div key={item.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2 h-2 rounded-full ${item.color}`} />
                    <span className="text-xs font-semibold text-slate-800">{item.name}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">{item.ping}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Uptime last 30 days</span>
            <span className="font-bold text-emerald-600">99.98%</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function TenantAdminDashboardView() {
  const stats = [
    { title: "Today's Bookings", value: '42', change: '8 pending', icon: Calendar, color: 'text-blue-600 bg-blue-50' },
    { title: 'Staff on Duty', value: '11 / 14', change: '2 on leave', icon: UserCheck, color: 'text-emerald-600 bg-emerald-50' },
    { title: 'Weekly Revenue', value: '$12,490', change: '+9.2% vs last week', icon: DollarSign, color: 'text-indigo-600 bg-indigo-50' },
    { title: 'Average Review', value: '4.92', change: '248 ratings', icon: Star, color: 'text-amber-600 bg-amber-50' }
  ]

  const schedule = [
    { client: 'Eleanor Vance', service: 'Comprehensive Health Checkup', staff: 'Dr. Sarah Chen', time: '10:00 AM', status: 'Confirmed' },
    { client: 'Marcus Brody', service: 'Dental Cleaning & Fluoride', staff: 'Mark Jenkins', time: '11:15 AM', status: 'In Progress' },
    { client: 'Sophia Patel', service: 'Therapeutic Consultation', staff: 'Elena Rostova', time: '01:30 PM', status: 'Confirmed' },
    { client: 'Liam Johnson', service: 'Physical Therapy Session', staff: 'David Kim', time: '02:45 PM', status: 'Pending' }
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.title} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{s.title}</span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight">{s.value}</span>
                <p className="text-[11px] font-medium text-slate-500 mt-1">{s.change}</p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Today's Appointment Schedule</h2>
            <p className="text-xs text-slate-500">Live feed of scheduled bookings across your branch</p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Booking</span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Specialist Staff</th>
                <th className="py-3 px-4">Time Slot</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {schedule.map((item) => (
                <tr key={item.client} className="hover:bg-slate-50/50">
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{item.client}</td>
                  <td className="py-3.5 px-4 text-slate-600">{item.service}</td>
                  <td className="py-3.5 px-4 text-slate-700 font-medium">{item.staff}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">{item.time}</td>
                  <td className="py-3.5 px-4 text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      item.status === 'Confirmed'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : item.status === 'In Progress'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StaffDashboardView() {
  const [appointments, setAppointments] = useState([
    { id: 1, client: 'Sarah Connor', service: 'Standard Consultation', time: '09:30 AM', duration: '45m', status: 'Completed' },
    { id: 2, client: 'Michael Scott', service: 'Follow-up Evaluation', time: '11:00 AM', duration: '30m', status: 'In Progress' },
    { id: 3, client: 'Pam Beesly', service: 'Therapy & Assessment', time: '01:30 PM', duration: '60m', status: 'Upcoming' },
    { id: 4, client: 'Jim Halpert', service: 'Diagnostic Review', time: '03:00 PM', duration: '45m', status: 'Upcoming' }
  ])

  const toggleStatus = (id) => {
    setAppointments((prev) =>
      prev.map((app) => {
        if (app.id === id) {
          const next = app.status === 'Upcoming' ? 'In Progress' : app.status === 'In Progress' ? 'Completed' : 'Completed'
          return { ...app, status: next }
        }
        return app
      })
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Today's Assigned</span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900">4</span>
            <span className="text-xs text-slate-500">clients scheduled</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed Today</span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-emerald-600">1</span>
            <span className="text-xs text-slate-500">service completed</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Duty Status</span>
          <div className="mt-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-bold text-slate-900">On Active Duty</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
        <h2 className="text-base font-bold text-slate-900 mb-1">Your Daily Queue</h2>
        <p className="text-xs text-slate-500 mb-4">Click action to update patient or client status</p>

        <div className="space-y-3">
          {appointments.map((app) => (
            <div key={app.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-xs text-blue-600 shadow-2xs">
                  {app.time.split(' ')[0]}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{app.client}</h3>
                  <p className="text-xs text-slate-500">{app.service} &bull; {app.duration}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 justify-end">
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                  app.status === 'Completed'
                    ? 'bg-emerald-100 text-emerald-800'
                    : app.status === 'In Progress'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {app.status}
                </span>

                {app.status !== 'Completed' && (
                  <button
                    type="button"
                    onClick={() => toggleStatus(app.id)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-2xs cursor-pointer"
                  >
                    {app.status === 'Upcoming' ? 'Start Service' : 'Complete'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function CustomerDashboardView() {
  const bookings = [
    { id: 'BK-902', provider: 'City Central Health', service: 'Annual Preventive Health Exam', date: 'Tomorrow, 10:30 AM', specialist: 'Dr. Sarah Chen', status: 'Confirmed' },
    { id: 'BK-884', provider: 'Elysian Salon & Spa', service: 'Hair Styling & Organic Treatment', date: 'Nov 02, 02:00 PM', specialist: 'Mark Jenkins', status: 'Confirmed' }
  ]

  const history = [
    { id: 'BK-711', provider: 'Apex Dental Care', service: 'Routine Cleaning', date: 'Sep 15, 2026', cost: '$85.00' },
    { id: 'BK-620', provider: 'Elysian Salon & Spa', service: 'Deep Tissue Massage', date: 'Aug 28, 2026', cost: '$120.00' }
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Upcoming Bookings</span>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-blue-600">2</span>
            <span className="text-xs text-slate-500 ml-2">scheduled appointments</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed Visits</span>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-slate-900">14</span>
            <span className="text-xs text-slate-500 ml-2">all time</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reward Points</span>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-amber-600">450 pts</span>
            <span className="text-xs text-emerald-600 font-semibold ml-2">Gold Member</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Your Scheduled Appointments</h2>
            <p className="text-xs text-slate-500">Upcoming booked sessions and locations</p>
          </div>
          <Link
            to="/#services"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Book New Appointment</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map((b) => (
            <div key={b.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-200/70 text-slate-700">{b.id}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">{b.status}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{b.service}</h3>
                <p className="text-xs text-blue-600 font-medium mt-0.5">{b.provider}</p>
                <div className="mt-3 space-y-1 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{b.date}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                    <span>Specialist: {b.specialist}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-end gap-2">
                <button
                  type="button"
                  className="px-3 py-1 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Reschedule
                </button>
                <button
                  type="button"
                  className="px-3 py-1 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5">
        <h2 className="text-base font-bold text-slate-900 mb-1">Past Appointment History</h2>
        <p className="text-xs text-slate-500 mb-4">Completed visits and receipts</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-3">Booking ID</th>
                <th className="py-2.5 px-3">Provider</th>
                <th className="py-2.5 px-3">Service</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3 text-right">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((h) => (
                <tr key={h.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-3 font-mono text-slate-500">{h.id}</td>
                  <td className="py-3 px-3 font-semibold text-slate-900">{h.provider}</td>
                  <td className="py-3 px-3 text-slate-600">{h.service}</td>
                  <td className="py-3 px-3 text-slate-500">{h.date}</td>
                  <td className="py-3 px-3 text-right font-medium text-slate-800">{h.cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
