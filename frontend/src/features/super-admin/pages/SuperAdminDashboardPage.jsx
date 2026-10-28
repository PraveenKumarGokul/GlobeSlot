import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Bell,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileText,
  PieChart,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  ShieldCheck,
  Sliders,
  TrendingUp,
  Users,
  X,
  Zap
} from 'lucide-react'
import PlatformStats from '../components/PlatformStats.jsx'

const initialTenants = [
  {
    id: 'TEN-8841',
    name: 'Wellness Health',
    domain: 'wellnesshealth.globeslot.io',
    contact: 'Dr. Evelyn Reed',
    email: 'evelyn@wellnesshealth.com',
    plan: 'Enterprise',
    status: 'Active',
    usersCount: 42,
    registrationDate: 'Oct 14, 2026'
  },
  {
    id: 'TEN-8835',
    name: 'Studio North',
    domain: 'studionorth.globeslot.io',
    contact: 'Marcus Vance',
    email: 'marcus@studionorth.design',
    plan: 'Pro',
    status: 'Active',
    usersCount: 19,
    registrationDate: 'Oct 11, 2026'
  },
  {
    id: 'TEN-8828',
    name: 'Horizon Dental',
    domain: 'horizondental.globeslot.io',
    contact: 'Dr. Clara Thorne',
    email: 'clara@horizondental.org',
    plan: 'Pro',
    status: 'Pending',
    usersCount: 14,
    registrationDate: 'Oct 25, 2026'
  },
  {
    id: 'TEN-8812',
    name: 'Atlas Consulting',
    domain: 'atlasconsulting.globeslot.io',
    contact: 'Julian Drake',
    email: 'julian@atlasconsulting.io',
    plan: 'Enterprise',
    status: 'Suspended',
    usersCount: 56,
    registrationDate: 'Sep 29, 2026'
  },
  {
    id: 'TEN-8804',
    name: 'Bloom Wellness',
    domain: 'bloomwellness.globeslot.io',
    contact: 'Maya Patel',
    email: 'maya@bloomwellness.com',
    plan: 'Starter',
    status: 'Active',
    usersCount: 8,
    registrationDate: 'Sep 18, 2026'
  },
  {
    id: 'TEN-8796',
    name: 'Apex Legal Solutions',
    domain: 'apexlegal.globeslot.io',
    contact: 'Robert Sterling',
    email: 'r.sterling@apexlegal.com',
    plan: 'Enterprise',
    status: 'Active',
    usersCount: 38,
    registrationDate: 'Sep 08, 2026'
  },
  {
    id: 'TEN-8788',
    name: 'Nova Dental Specialists',
    domain: 'novadental.globeslot.io',
    contact: 'Dr. Kevin Zhao',
    email: 'kevin@novadental.com',
    plan: 'Pro',
    status: 'Pending',
    usersCount: 11,
    registrationDate: 'Oct 26, 2026'
  },
  {
    id: 'TEN-8774',
    name: 'Beacon Veterinary Care',
    domain: 'beaconvet.globeslot.io',
    contact: 'Sarah Jenkins',
    email: 's.jenkins@beaconvet.net',
    plan: 'Starter',
    status: 'Suspended',
    usersCount: 6,
    registrationDate: 'Aug 24, 2026'
  },
  {
    id: 'TEN-8761',
    name: 'Zenith Therapy Collective',
    domain: 'zeniththerapy.globeslot.io',
    contact: 'Amara Finch',
    email: 'amara@zeniththerapy.org',
    plan: 'Pro',
    status: 'Active',
    usersCount: 22,
    registrationDate: 'Aug 12, 2026'
  },
  {
    id: 'TEN-8750',
    name: 'Aura Aesthetics Clinic',
    domain: 'auraaesthetics.globeslot.io',
    contact: 'Dr. Liam Thorne',
    email: 'liam@auraaesthetics.io',
    plan: 'Enterprise',
    status: 'Active',
    usersCount: 31,
    registrationDate: 'Jul 30, 2026'
  }
]

const initialApprovals = [
  {
    id: 'TEN-8828',
    businessName: 'Horizon Dental Specialists',
    contactName: 'Dr. Clara Thorne',
    email: 'clara@horizondental.org',
    plan: 'Pro Plan ($149/mo)',
    submittedAt: '18 mins ago',
    emailVerified: true
  },
  {
    id: 'TEN-8788',
    businessName: 'Nova Dental Specialists',
    contactName: 'Dr. Kevin Zhao',
    email: 'kevin@novadental.com',
    plan: 'Pro Plan ($149/mo)',
    submittedAt: '2 hours ago',
    emailVerified: true
  },
  {
    id: 'TEN-8862',
    businessName: 'Summit Physical Therapy',
    contactName: 'David Miller',
    email: 'david@summitpt.org',
    plan: 'Enterprise ($499/mo)',
    submittedAt: '5 hours ago',
    emailVerified: false
  }
]

const growthPoints = [
  { month: 'May', value: 74, x: 24, y: 110 },
  { month: 'Jun', value: 86, x: 92, y: 92 },
  { month: 'Jul', value: 98, x: 160, y: 74 },
  { month: 'Aug', value: 110, x: 228, y: 56 },
  { month: 'Sep', value: 119, x: 296, y: 40 },
  { month: 'Oct', value: 128, x: 364, y: 22 }
]

function buildSmoothLinePath(points) {
  if (!points || points.length === 0) return ''
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] || p2
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x} ${p2.y}`
  }
  return d
}

const appointmentBars = [
  { month: 'May', volume: '2,100', heightPercent: 44 },
  { month: 'Jun', volume: '2,850', heightPercent: 58 },
  { month: 'Jul', volume: '3,400', heightPercent: 68 },
  { month: 'Aug', volume: '4,120', heightPercent: 80 },
  { month: 'Sep', volume: '4,950', heightPercent: 92 },
  { month: 'Oct', volume: '5,430', heightPercent: 100 }
]

const auditLogsData = [
  {
    id: 'LOG-401',
    event: 'Tenant Registration Approved',
    type: 'success',
    account: 'Horizon Dental Specialists (TEN-8828)',
    actor: 'Alex Morgan',
    actorRole: 'Super Admin',
    timestampUtc: '2026-10-28 13:42:15 UTC'
  },
  {
    id: 'LOG-400',
    event: 'Subscription Plan Upgraded (Starter -> Enterprise)',
    type: 'upgrade',
    account: 'Apex Legal Solutions (TEN-8796)',
    actor: 'System Automation',
    actorRole: 'Billing Webhook',
    timestampUtc: '2026-10-28 12:15:30 UTC'
  },
  {
    id: 'LOG-399',
    event: 'Tenant Account Suspended',
    type: 'warning',
    account: 'Atlas Consulting (TEN-8812)',
    actor: 'Alex Morgan',
    actorRole: 'Super Admin',
    timestampUtc: '2026-10-28 10:28:44 UTC'
  },
  {
    id: 'LOG-398',
    event: 'Security Policy Enforced: Platform 2FA',
    type: 'security',
    account: 'Global Security Policy',
    actor: 'Sarah Connor',
    actorRole: 'SecOps Lead',
    timestampUtc: '2026-10-28 08:50:12 UTC'
  },
  {
    id: 'LOG-397',
    event: 'New Tenant Provisioned',
    type: 'success',
    account: 'Wellness Health Clinic (TEN-8841)',
    actor: 'Alex Morgan',
    actorRole: 'Super Admin',
    timestampUtc: '2026-10-28 07:14:00 UTC'
  },
  {
    id: 'LOG-396',
    event: 'SSL Wildcard Certificate Auto-Renewed',
    type: 'system',
    account: '*.globeslot.io',
    actor: 'CertManager Bot',
    actorRole: 'Automated Bot',
    timestampUtc: '2026-10-28 04:00:22 UTC'
  }
]

export default function SuperAdminDashboardPage() {
  const [dateRange, setDateRange] = useState('30d')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [planFilter, setPlanFilter] = useState('ALL')
  const [currentPage, setCurrentPage] = useState(1)
  const [tenants, setTenants] = useState(initialTenants)
  const [approvals, setApprovals] = useState(initialApprovals)
  const [selectedTenant, setSelectedTenant] = useState(null)
  const [toastMessage, setToastMessage] = useState('')
  const [activeBar, setActiveBar] = useState(null)
  const [activeGrowthPoint, setActiveGrowthPoint] = useState(null)

  const itemsPerPage = 5

  const stats = [
    {
      label: 'Total Tenants',
      value: '128',
      change: '+12%',
      description: 'vs last month',
      icon: Building2,
      iconBg: 'bg-blue-50 text-blue-600'
    },
    {
      label: 'Active Users',
      value: '4,520',
      change: '+8.4%',
      description: 'vs last month',
      icon: Users,
      iconBg: 'bg-indigo-50 text-indigo-600'
    },
    {
      label: 'Appointments',
      value: '24,850',
      change: '+24.6%',
      description: 'vs last month',
      icon: Calendar,
      iconBg: 'bg-emerald-50 text-emerald-600'
    },
    {
      label: 'Monthly Revenue',
      value: '$42,800',
      change: '+15.2%',
      description: 'vs last month',
      icon: CreditCard,
      iconBg: 'bg-sky-50 text-sky-600'
    },
    {
      label: 'System Uptime',
      value: '99.98%',
      change: 'Optimal',
      description: '30-day SLA',
      icon: Activity,
      iconBg: 'bg-teal-50 text-teal-600'
    }
  ]

  const subscriptionPlans = [
    { name: 'Professional', count: 64, percent: 50.0, color: '#3b82f6', bgClass: 'bg-blue-500' },
    { name: 'Enterprise', count: 38, percent: 29.7, color: '#8b5cf6', bgClass: 'bg-purple-500' },
    { name: 'Starter', count: 26, percent: 20.3, color: '#0ea5e9', bgClass: 'bg-sky-500' }
  ]

  const serviceIndicators = [
    { name: 'API Gateway', status: 'Operational', latency: '42ms', uptime: '99.99%', icon: Server },
    { name: 'Database Cluster', status: 'Operational', latency: '12ms', uptime: '99.98%', icon: Database },
    { name: 'Scheduler Service', status: 'Operational', latency: '8ms', uptime: '100%', icon: Zap },
    { name: 'Notifications Relay', status: 'Operational', latency: '65ms', uptime: '99.95%', icon: Bell }
  ]

  const platformSettingsOptions = [
    {
      title: 'Global Configurations',
      subtitle: 'Environment variables, domain mappings, and API quotas',
      icon: Sliders,
      path: '/super-admin/settings',
      iconBg: 'bg-blue-50 text-blue-600'
    },
    {
      title: 'Security Policies',
      subtitle: 'Enforce multi-factor auth, session timeout, and IP allowlists',
      icon: ShieldCheck,
      path: '/super-admin/settings',
      iconBg: 'bg-indigo-50 text-indigo-600'
    },
    {
      title: 'Platform Notifications',
      subtitle: 'Broadcast announcements, email digests, and webhook alerts',
      icon: Bell,
      path: '/super-admin/settings',
      iconBg: 'bg-purple-50 text-purple-600'
    }
  ]

  const showToast = (message) => {
    setToastMessage(message)
    setTimeout(() => {
      setToastMessage('')
    }, 3200)
  }

  const handleExportReport = () => {
    const csvHeader = 'Tenant ID,Business Name,Contact,Email,Plan,Status,Users,Registration Date\n'
    const csvRows = tenants
      .map(
        (t) =>
          `"${t.id}","${t.name}","${t.contact}","${t.email}","${t.plan}","${t.status}",${t.usersCount},"${t.registrationDate}"`
      )
      .join('\n')
    const blob = new Blob([csvHeader + csvRows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `reports-analytics-${dateRange}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    showToast('Report exported successfully as CSV')
  }

  const handleUpdateTenantStatus = (id, newStatus) => {
    setTenants((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    )
    showToast(`Tenant ${id} status updated to ${newStatus}`)
  }

  const handleApproveRequest = (request) => {
    setApprovals((prev) => prev.filter((item) => item.id !== request.id))
    setTenants((prev) => {
      const exists = prev.find((t) => t.id === request.id)
      if (exists) {
        return prev.map((t) => (t.id === request.id ? { ...t, status: 'Active' } : t))
      }
      return [
        {
          id: request.id,
          name: request.businessName,
          domain: `${request.businessName.toLowerCase().replace(/[^a-z0-9]/g, '')}.globeslot.io`,
          contact: request.contactName,
          email: request.email,
          plan: request.plan.includes('Enterprise') ? 'Enterprise' : 'Pro',
          status: 'Active',
          usersCount: 1,
          registrationDate: 'Just now'
        },
        ...prev
      ]
    })
    showToast(`Approved registration for ${request.businessName}`)
  }

  const handleRejectRequest = (request) => {
    setApprovals((prev) => prev.filter((item) => item.id !== request.id))
    showToast(`Rejected registration request for ${request.businessName}`)
  }

  const filteredTenants = useMemo(() => {
    return tenants.filter((tenant) => {
      const matchesSearch =
        tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tenant.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tenant.email.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus =
        statusFilter === 'ALL' || tenant.status.toUpperCase() === statusFilter.toUpperCase()
      const matchesPlan =
        planFilter === 'ALL' || tenant.plan.toUpperCase() === planFilter.toUpperCase()
      return matchesSearch && matchesStatus && matchesPlan
    })
  }, [tenants, searchQuery, statusFilter, planFilter])

  const totalPages = Math.max(1, Math.ceil(filteredTenants.length / itemsPerPage))
  const paginatedTenants = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredTenants.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredTenants, currentPage])

  const linePath = useMemo(() => buildSmoothLinePath(growthPoints), [])
  const areaPath = useMemo(() => {
    if (!growthPoints.length) return ''
    return `${linePath} L ${growthPoints[growthPoints.length - 1].x} 135 L ${growthPoints[0].x} 135 Z`
  }, [linePath])

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage('')}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {selectedTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-sm">
                  {selectedTenant.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{selectedTenant.name}</h3>
                  <p className="text-xs text-slate-500 font-mono">{selectedTenant.id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedTenant(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Subscription Plan</span>
                <p className="font-semibold text-slate-800">{selectedTenant.plan}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Status</span>
                <p className="font-semibold text-slate-800">{selectedTenant.status}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Primary Contact</span>
                <p className="font-semibold text-slate-800">{selectedTenant.contact}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400">Registered Date</span>
                <p className="font-semibold text-slate-800">{selectedTenant.registrationDate}</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
              <span className="text-slate-400">Domain Address</span>
              <p className="font-medium text-blue-600 flex items-center gap-1.5">
                <span>{selectedTenant.domain}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedTenant(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              {selectedTenant.status === 'Active' && (
                <button
                  onClick={() => {
                    handleUpdateTenantStatus(selectedTenant.id, 'Suspended')
                    setSelectedTenant(null)
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
                >
                  Suspend Tenant
                </button>
              )}
              {selectedTenant.status === 'Suspended' && (
                <button
                  onClick={() => {
                    handleUpdateTenantStatus(selectedTenant.id, 'Active')
                    setSelectedTenant(null)
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-2xs cursor-pointer"
                >
                  Reactivate Tenant
                </button>
              )}
              {selectedTenant.status === 'Pending' && (
                <button
                  onClick={() => {
                    handleUpdateTenantStatus(selectedTenant.id, 'Active')
                    setSelectedTenant(null)
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-2xs cursor-pointer"
                >
                  Approve Registration
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-6 sm:p-7 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/15 text-white text-xs font-semibold backdrop-blur-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Platform Infrastructure Online
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Welcome to Super Admin Workspace
          </h2>
          <p className="text-sm text-blue-100 max-w-2xl">
            Monitor multi-tenant infrastructure, evaluate pending tenant onboarding requests, and audit real-time system metrics across all clusters.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/super-admin/approvals"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-700 text-sm font-semibold hover:bg-blue-50 transition-all shadow-sm"
          >
            <span>Review Pending Approvals</span>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
              {approvals.length}
            </span>
          </Link>
          <Link
            to="/super-admin/health"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-all backdrop-blur-xs"
          >
            <Activity className="w-4 h-4" />
            <span>System Telemetry</span>
          </Link>
        </div>
      </div>

      <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                {approvals.length} Tenant Registration Approvals Pending
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[11px] font-bold">
                Action Required
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              New business accounts are waiting for identity verification and domain provisioning.
            </p>
          </div>
        </div>
        <Link
          to="/super-admin/approvals"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-600 hover:bg-amber-700 text-white transition-colors shrink-0 shadow-2xs"
        >
          <span>View Pending Requests</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <PlatformStats stats={stats} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Reports & Analytics
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational metrics, user appointment volume, and tenant activity telemetry
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-white shadow-2xs hover:border-slate-300 transition-colors">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="text-xs font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer pr-2"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
                <option value="ytd">Year to Date</option>
              </select>
            </div>
          </div>
          <button
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all active:scale-98 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between h-[320px]">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Tenant Growth</h3>
                <p className="text-xs text-slate-400 mt-0.5">Monthly registration trend</p>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/50">
                <TrendingUp className="w-3 h-3" />
                +18.2%
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">128</span>
              <span className="text-xs text-slate-400 font-medium">active organizations</span>
            </div>
          </div>

          <div className="relative w-full h-[140px] mt-2">
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 388 140"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="tenantGrowthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <line x1="20" y1="25" x2="368" y2="25" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="20" y1="65" x2="368" y2="65" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="20" y1="105" x2="368" y2="105" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />

              <path d={areaPath} fill="url(#tenantGrowthGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="#2563eb"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {growthPoints.map((pt, idx) => (
                <g key={idx}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={activeGrowthPoint?.month === pt.month ? 5 : 3.5}
                    fill="#ffffff"
                    stroke="#2563eb"
                    strokeWidth="2.5"
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setActiveGrowthPoint(pt)}
                    onMouseLeave={() => setActiveGrowthPoint(null)}
                  />
                </g>
              ))}
            </svg>

            {activeGrowthPoint && (
              <div
                className="absolute -top-3 z-10 px-2 py-1 rounded bg-slate-900 text-white text-[10px] font-semibold shadow-md pointer-events-none transform -translate-x-1/2"
                style={{ left: `${(activeGrowthPoint.x / 388) * 100}%` }}
              >
                {activeGrowthPoint.month}: {activeGrowthPoint.value} tenants
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
            {growthPoints.map((pt) => (
              <span key={pt.month}>{pt.month}</span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between h-[320px]">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Appointment Activity</h3>
                <p className="text-xs text-slate-400 mt-0.5">Appointment volume over time</p>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/50">
                +24.6%
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">24,850</span>
              <span className="text-xs text-slate-400 font-medium">bookings logged</span>
            </div>
          </div>

          <div className="relative w-full h-[140px] flex items-end justify-between gap-2.5 px-2 mt-2">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
              <div className="border-b border-dashed border-slate-100 w-full h-0" />
              <div className="border-b border-dashed border-slate-100 w-full h-0" />
              <div className="border-b border-dashed border-slate-100 w-full h-0" />
            </div>

            {appointmentBars.map((bar) => {
              const isActive = activeBar?.month === bar.month
              return (
                <div
                  key={bar.month}
                  className="relative z-10 flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
                  onMouseEnter={() => setActiveBar(bar)}
                  onMouseLeave={() => setActiveBar(null)}
                >
                  {isActive && (
                    <div className="absolute -top-7 px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-semibold whitespace-nowrap shadow-md pointer-events-none">
                      {bar.volume}
                    </div>
                  )}
                  <div
                    style={{ height: `${bar.heightPercent}%` }}
                    className={`w-full max-w-[32px] rounded-t-md transition-all duration-200 ${
                      isActive
                        ? 'bg-blue-600 shadow-xs'
                        : 'bg-blue-500/80 group-hover:bg-blue-600'
                    }`}
                  />
                </div>
              )
            })}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-medium px-2">
            {appointmentBars.map((bar) => (
              <span key={bar.month}>{bar.month}</span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between h-[320px]">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Platform Usage</h3>
                <p className="text-xs text-slate-400 mt-0.5">Engagement & module adoption</p>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/50">
                Optimal
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">88.4%</span>
              <span className="text-xs text-slate-400 font-medium">overall engagement</span>
            </div>
          </div>

          <div className="space-y-3.5 my-auto">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Scheduling</span>
                <span className="font-bold text-blue-600">94%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div className="bg-blue-600 h-2 rounded-full w-[94%]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Team Management</span>
                <span className="font-bold text-indigo-600">78%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div className="bg-indigo-600 h-2 rounded-full w-[78%]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Integrations</span>
                <span className="font-bold text-emerald-600">62%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div className="bg-emerald-500 h-2 rounded-full w-[62%]" />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Active tenant telemetry</span>
            <span className="font-semibold text-slate-600">3 Core Modules</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Tenant Management</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Directory of registered organizations, plan tiers, and lifecycle controls
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search by name or tenant ID..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value)
                      setCurrentPage(1)
                    }}
                    className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-slate-900 placeholder:text-slate-400 w-52 sm:w-56"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value)
                      setCurrentPage(1)
                    }}
                    className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer font-medium"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="PENDING">Pending</option>
                    <option value="SUSPENDED">Suspended</option>
                  </select>

                  <select
                    value={planFilter}
                    onChange={(e) => {
                      setPlanFilter(e.target.value)
                      setCurrentPage(1)
                    }}
                    className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer font-medium"
                  >
                    <option value="ALL">All Plans</option>
                    <option value="ENTERPRISE">Enterprise</option>
                    <option value="PRO">Pro</option>
                    <option value="STARTER">Starter</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5">Business Name</th>
                    <th className="px-5 py-3.5">Tenant ID</th>
                    <th className="px-5 py-3.5">Registration Date</th>
                    <th className="px-5 py-3.5">Subscription Plan</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedTenants.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-5 py-8 text-center text-slate-400">
                        No tenants matched the search and filter criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedTenants.map((tenant) => (
                      <tr key={tenant.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-100">
                              {tenant.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">{tenant.name}</div>
                              <div className="text-[11px] text-slate-400">{tenant.domain}</div>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 font-mono text-slate-700 text-xs">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                            {tenant.id}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-slate-500 font-medium">
                          {tenant.registrationDate}
                        </td>

                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              tenant.plan === 'Enterprise'
                                ? 'bg-purple-50 text-purple-700 border border-purple-200/50'
                                : tenant.plan === 'Pro'
                                ? 'bg-blue-50 text-blue-700 border border-blue-200/50'
                                : 'bg-slate-100 text-slate-700 border border-slate-200/50'
                            }`}
                          >
                            {tenant.plan}
                          </span>
                        </td>

                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              tenant.status === 'Active'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50'
                                : tenant.status === 'Pending'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200/50'
                                : 'bg-rose-50 text-rose-700 border border-rose-200/50'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                tenant.status === 'Active'
                                  ? 'bg-emerald-500'
                                  : tenant.status === 'Pending'
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                              }`}
                            />
                            {tenant.status}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5 justify-end">
                            <button
                              onClick={() => setSelectedTenant(tenant)}
                              className="px-2 py-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors font-medium text-xs flex items-center gap-1 cursor-pointer"
                              title="View Details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>

                            {tenant.status === 'Active' && (
                              <>
                                <Link
                                  to={`/super-admin/tenants`}
                                  className="px-2 py-1 rounded-lg text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-colors font-semibold text-xs"
                                >
                                  Manage
                                </Link>
                                <button
                                  onClick={() => handleUpdateTenantStatus(tenant.id, 'Suspended')}
                                  className="px-2 py-1 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors font-medium text-xs cursor-pointer"
                                  title="Suspend Tenant"
                                >
                                  Suspend
                                </button>
                              </>
                            )}

                            {tenant.status === 'Pending' && (
                              <button
                                onClick={() => handleUpdateTenantStatus(tenant.id, 'Active')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors font-semibold text-xs shadow-2xs cursor-pointer"
                              >
                                Approve
                              </button>
                            )}

                            {tenant.status === 'Suspended' && (
                              <button
                                onClick={() => handleUpdateTenantStatus(tenant.id, 'Active')}
                                className="px-2.5 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors font-semibold text-xs shadow-2xs flex items-center gap-1 cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Reactivate</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Showing{' '}
              <strong className="text-slate-700">
                {filteredTenants.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}
              </strong>{' '}
              to{' '}
              <strong className="text-slate-700">
                {Math.min(currentPage * itemsPerPage, filteredTenants.length)}
              </strong>{' '}
              of <strong className="text-slate-700">{filteredTenants.length}</strong> tenants
            </div>

            <div className="flex items-center gap-1 self-end sm:self-auto">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-3 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    currentPage === pageNum
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-sm">Pending Approvals</h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                  {approvals.length}
                </span>
              </div>
              <Link
                to="/super-admin/approvals"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>Review All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {approvals.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs">
                  All tenant onboarding requests have been reviewed.
                </div>
              ) : (
                approvals.map((req) => (
                  <div key={req.id} className="py-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-slate-900 text-xs">{req.businessName}</h4>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">{req.id}</div>
                      </div>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1 shrink-0 font-medium">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {req.submittedAt}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-600 font-medium">{req.plan}</span>
                      {req.emailVerified ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold text-[10px] border border-emerald-200/60">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Email Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full font-semibold text-[10px] border border-amber-200/60">
                          <AlertCircle className="w-3 h-3 text-amber-600" />
                          Unverified
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-50 p-2 rounded-lg">
                      <span className="text-slate-600">{req.contactName}</span>
                      <span className="text-slate-400 truncate max-w-[140px]">{req.email}</span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => handleApproveRequest(req)}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => handleRejectRequest(req)}
                        className="py-1.5 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <Link
              to="/super-admin/approvals"
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200/70 hover:border-blue-200 text-xs font-semibold text-slate-700 hover:text-blue-700 transition-all"
            >
              <span>Review All Requests</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <PieChart className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Subscription Overview</h3>
                  <p className="text-xs text-slate-400">Tiers, renewals, and billing health</p>
                </div>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                128 Active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center py-4">
              <div className="sm:col-span-5 flex justify-center">
                <div className="relative w-36 h-36">
                  <svg className="w-full h-full -rotate-90 origin-center" viewBox="0 0 140 140">
                    <circle
                      cx="70"
                      cy="70"
                      r="48"
                      fill="none"
                      stroke="#f1f5f9"
                      strokeWidth="14"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r="48"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="14"
                      strokeDasharray="150.80 301.59"
                      strokeDashoffset="0"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r="48"
                      fill="none"
                      stroke="#8b5cf6"
                      strokeWidth="14"
                      strokeDasharray="89.54 301.59"
                      strokeDashoffset="-150.80"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r="48"
                      fill="none"
                      stroke="#0ea5e9"
                      strokeWidth="14"
                      strokeDasharray="61.25 301.59"
                      strokeDashoffset="-240.34"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-2xl font-bold tracking-tight text-slate-900">128</span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Active Plans</span>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-7 space-y-2.5">
                {subscriptionPlans.map((plan) => (
                  <div key={plan.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${plan.bgClass}`} />
                      <span className="font-semibold text-slate-800">{plan.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{plan.count}</span>
                      <span className="text-slate-400 text-[11px]">({plan.percent}%)</span>
                    </div>
                  </div>
                ))}

                <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block">Upcoming Renewals</span>
                    <strong className="text-slate-800 font-semibold">14 Accounts ($12.4k)</strong>
                  </div>
                  <div className="p-2 rounded-xl bg-amber-50/80 border border-amber-100">
                    <span className="text-amber-800 block">Pending Reviews</span>
                    <strong className="text-amber-900 font-semibold">2 Flagged Manual</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Link
              to="/super-admin/subscriptions"
              className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              View Renewals
            </Link>
            <Link
              to="/super-admin/subscriptions"
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-colors"
            >
              Manage Plans
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">System Monitoring</h3>
                  <p className="text-xs text-slate-400">Platform infrastructure health & telemetry</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Operational
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 my-3.5">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">Uptime</span>
                <span className="text-sm font-bold text-slate-900 mt-0.5 block">99.98%</span>
                <span className="text-[10px] text-emerald-600 font-medium">30-day SLA</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">Avg Latency</span>
                <span className="text-sm font-bold text-slate-900 mt-0.5 block">38ms</span>
                <span className="text-[10px] text-slate-500 font-medium">&lt; 50ms SLA</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">Error Rate</span>
                <span className="text-sm font-bold text-slate-900 mt-0.5 block">0.02%</span>
                <span className="text-[10px] text-emerald-600 font-medium">Optimal</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {serviceIndicators.map((svc) => {
                const IconComponent = svc.icon
                return (
                  <div key={svc.name} className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <IconComponent className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="font-semibold text-slate-700 text-[11px]">{svc.name}</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600">{svc.uptime}</span>
                  </div>
                )
              })}
            </div>

            <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 space-y-1">
              <div className="flex items-center justify-between">
                <span>Recent Request Activity:</span>
                <strong className="text-slate-700 font-semibold">2.4M requests / 24h (840 req/min)</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Background Jobs:</span>
                <strong className="text-slate-700 font-semibold">18,450 processed • 0 failed • 4 in queue</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end pt-3 border-t border-slate-100">
            <Link
              to="/super-admin/health"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <span>View Status</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Recent Activity & Audit Logs</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Immutable record of administrative operations and events</p>
                </div>
              </div>
              <Link
                to="/super-admin/audit-logs"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>View All Logs</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5">Administrative Action</th>
                    <th className="px-5 py-3.5">Affected Account</th>
                    <th className="px-5 py-3.5">Performed By</th>
                    <th className="px-5 py-3.5 text-right">Timestamp (UTC)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditLogsData.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          {log.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                          {log.type === 'upgrade' && <Zap className="w-4 h-4 text-purple-500 shrink-0" />}
                          {log.type === 'warning' && <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                          {log.type === 'security' && <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />}
                          {log.type === 'system' && <RefreshCw className="w-4 h-4 text-slate-400 shrink-0" />}
                          <span className="font-semibold text-slate-800">{log.event}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-700">
                        {log.account}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-slate-800 font-medium">{log.actor}</div>
                        <div className="text-[10px] text-slate-400">{log.actorRole}</div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-[11px] text-slate-500">
                        {log.timestampUtc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Showing latest 6 administrative events</span>
            <Link
              to="/super-admin/audit-logs"
              className="font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Audit Log Explorer</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Platform Settings</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Global configuration & security controls</p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-100 my-2">
              {platformSettingsOptions.map((opt) => {
                const IconComponent = opt.icon
                return (
                  <Link
                    key={opt.title}
                    to={opt.path}
                    className="py-3.5 flex items-center justify-between group hover:bg-slate-50/70 -mx-2 px-2 rounded-xl transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2.5 rounded-xl ${opt.iconBg} shrink-0 mt-0.5 group-hover:scale-105 transition-transform`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900 text-xs group-hover:text-blue-600 transition-colors">
                          {opt.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                          {opt.subtitle}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                  </Link>
                )
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <Link
              to="/super-admin/settings"
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200/70 hover:border-blue-200 text-xs font-semibold text-slate-700 hover:text-blue-700 transition-all"
            >
              <span>Open All Settings</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
