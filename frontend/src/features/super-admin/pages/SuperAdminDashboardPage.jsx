import { useState, useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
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
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SearchX,
  Server,
  ShieldCheck,
  Sliders,
  Sparkles,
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

const DATE_RANGE_OPTIONS = [
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: 'ytd', label: 'Year to Date' }
]

const STATUS_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'SUSPENDED', label: 'Suspended' }
]

const PLAN_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All Plans' },
  { value: 'ENTERPRISE', label: 'Enterprise' },
  { value: 'PRO', label: 'Pro' },
  { value: 'STARTER', label: 'Starter' }
]

function ThemedSelect({
  value,
  onChange,
  options,
  icon: Icon,
  placeholder,
  className = '',
  buttonClassName = '',
  menuClassName = ''
}) {
  const [isOpen, setIsOpen] = useState(false)
  const currentOption = options.find((opt) => opt.value === value)
  const label = currentOption ? currentOption.label : placeholder || value

  return (
    <div className={`relative ${isOpen ? 'z-50' : ''} ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`h-[34px] px-3 text-xs rounded-xl border bg-white flex items-center justify-between gap-2 text-slate-700 transition-all shadow-2xs cursor-pointer select-none whitespace-nowrap ${
          isOpen
            ? 'border-blue-600 ring-2 ring-blue-600/20 text-slate-900'
            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-1.5 truncate">
          {Icon && <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
          <span className="font-semibold text-slate-700 truncate">{label}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-blue-600' : ''
          }`}
        />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div
            className={`absolute z-50 left-0 top-full mt-1.5 min-w-[150px] w-max max-w-xs bg-white rounded-xl border border-slate-200 shadow-xl shadow-slate-900/10 p-1.5 transition-all animate-in fade-in zoom-in-95 duration-100 ${menuClassName}`}
          >
            {options.map((option) => {
              const isSelected = option.value === value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value)
                    setIsOpen(false)
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-xs rounded-lg transition-all cursor-pointer text-left ${
                    isSelected
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium'
                  }`}
                >
                  <span className="whitespace-nowrap">{option.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

const initialSubscriptions = [
  {
    id: 'SUB-9104',
    tenantId: 'TEN-8841',
    tenantName: 'Wellness Health',
    domain: 'wellnesshealth.globeslot.io',
    contact: 'Dr. Evelyn Reed',
    email: 'evelyn@wellnesshealth.com',
    plan: 'Enterprise',
    billingCycle: 'Monthly',
    amount: 499,
    status: 'Active',
    startDate: 'Oct 14, 2025',
    renewalDate: 'Nov 14, 2026',
    seatsUsed: 42,
    seatsLimit: 100,
    storageUsedGB: 84,
    storageLimitGB: 250,
    paymentMethod: 'Visa ending in 4242',
    autoRenew: true
  },
  {
    id: 'SUB-9088',
    tenantId: 'TEN-8835',
    tenantName: 'Studio North',
    domain: 'studionorth.globeslot.io',
    contact: 'Marcus Vance',
    email: 'marcus@studionorth.design',
    plan: 'Pro',
    billingCycle: 'Monthly',
    amount: 149,
    status: 'Active',
    startDate: 'Oct 11, 2025',
    renewalDate: 'Nov 11, 2026',
    seatsUsed: 19,
    seatsLimit: 35,
    storageUsedGB: 38,
    storageLimitGB: 75,
    paymentMethod: 'Mastercard ending in 8812',
    autoRenew: true
  },
  {
    id: 'SUB-9072',
    tenantId: 'TEN-8828',
    tenantName: 'Horizon Dental',
    domain: 'horizondental.globeslot.io',
    contact: 'Dr. Clara Thorne',
    email: 'clara@horizondental.org',
    plan: 'Pro',
    billingCycle: 'Annual',
    amount: 1490,
    status: 'Expiring Soon',
    startDate: 'Nov 02, 2025',
    renewalDate: 'Nov 02, 2026',
    seatsUsed: 14,
    seatsLimit: 35,
    storageUsedGB: 29,
    storageLimitGB: 75,
    paymentMethod: 'Amex ending in 1049',
    autoRenew: false
  },
  {
    id: 'SUB-9065',
    tenantId: 'TEN-8812',
    tenantName: 'Atlas Consulting',
    domain: 'atlasconsulting.globeslot.io',
    contact: 'Julian Drake',
    email: 'julian@atlasconsulting.io',
    plan: 'Enterprise',
    billingCycle: 'Monthly',
    amount: 499,
    status: 'Pending Payment',
    startDate: 'Sep 29, 2025',
    renewalDate: 'Oct 29, 2026',
    seatsUsed: 56,
    seatsLimit: 100,
    storageUsedGB: 112,
    storageLimitGB: 250,
    paymentMethod: 'Visa ending in 9931 (Failed)',
    autoRenew: true
  },
  {
    id: 'SUB-9051',
    tenantId: 'TEN-8804',
    tenantName: 'Bloom Wellness',
    domain: 'bloomwellness.globeslot.io',
    contact: 'Maya Patel',
    email: 'maya@bloomwellness.com',
    plan: 'Starter',
    billingCycle: 'Monthly',
    amount: 49,
    status: 'Active',
    startDate: 'Sep 18, 2025',
    renewalDate: 'Nov 18, 2026',
    seatsUsed: 8,
    seatsLimit: 10,
    storageUsedGB: 11,
    storageLimitGB: 20,
    paymentMethod: 'Visa ending in 3302',
    autoRenew: true
  },
  {
    id: 'SUB-9040',
    tenantId: 'TEN-8796',
    tenantName: 'Apex Legal Solutions',
    domain: 'apexlegal.globeslot.io',
    contact: 'Robert Sterling',
    email: 'r.sterling@apexlegal.com',
    plan: 'Enterprise',
    billingCycle: 'Annual',
    amount: 4990,
    status: 'Active',
    startDate: 'Sep 08, 2025',
    renewalDate: 'Sep 08, 2027',
    seatsUsed: 38,
    seatsLimit: 100,
    storageUsedGB: 96,
    storageLimitGB: 250,
    paymentMethod: 'Wire Transfer / ACH',
    autoRenew: true
  },
  {
    id: 'SUB-9033',
    tenantId: 'TEN-8788',
    tenantName: 'Nova Dental Specialists',
    domain: 'novadental.globeslot.io',
    contact: 'Dr. Kevin Zhao',
    email: 'kevin@novadental.com',
    plan: 'Pro',
    billingCycle: 'Monthly',
    amount: 149,
    status: 'Expiring Soon',
    startDate: 'Nov 05, 2025',
    renewalDate: 'Nov 05, 2026',
    seatsUsed: 11,
    seatsLimit: 35,
    storageUsedGB: 24,
    storageLimitGB: 75,
    paymentMethod: 'Mastercard ending in 5541',
    autoRenew: false
  },
  {
    id: 'SUB-9024',
    tenantId: 'TEN-8774',
    tenantName: 'Beacon Veterinary Care',
    domain: 'beaconvet.globeslot.io',
    contact: 'Sarah Jenkins',
    email: 's.jenkins@beaconvet.net',
    plan: 'Starter',
    billingCycle: 'Monthly',
    amount: 49,
    status: 'Pending Payment',
    startDate: 'Aug 24, 2025',
    renewalDate: 'Oct 24, 2026',
    seatsUsed: 6,
    seatsLimit: 10,
    storageUsedGB: 8,
    storageLimitGB: 20,
    paymentMethod: 'Visa ending in 1180 (Expired)',
    autoRenew: true
  },
  {
    id: 'SUB-9015',
    tenantId: 'TEN-8761',
    tenantName: 'Zenith Therapy Collective',
    domain: 'zeniththerapy.globeslot.io',
    contact: 'Amara Finch',
    email: 'amara@zeniththerapy.org',
    plan: 'Pro',
    billingCycle: 'Monthly',
    amount: 149,
    status: 'Active',
    startDate: 'Aug 12, 2025',
    renewalDate: 'Nov 12, 2026',
    seatsUsed: 22,
    seatsLimit: 35,
    storageUsedGB: 41,
    storageLimitGB: 75,
    paymentMethod: 'Visa ending in 7091',
    autoRenew: true
  },
  {
    id: 'SUB-9008',
    tenantId: 'TEN-8750',
    tenantName: 'Aura Aesthetics Clinic',
    domain: 'auraaesthetics.globeslot.io',
    contact: 'Dr. Liam Thorne',
    email: 'liam@auraaesthetics.io',
    plan: 'Enterprise',
    billingCycle: 'Monthly',
    amount: 499,
    status: 'Active',
    startDate: 'Jul 30, 2025',
    renewalDate: 'Nov 30, 2026',
    seatsUsed: 31,
    seatsLimit: 100,
    storageUsedGB: 68,
    storageLimitGB: 250,
    paymentMethod: 'Amex ending in 4492',
    autoRenew: true
  },
  {
    id: 'SUB-8992',
    tenantId: 'TEN-8742',
    tenantName: 'Summit Physical Therapy',
    domain: 'summitpt.globeslot.io',
    contact: 'David Miller',
    email: 'david@summitpt.org',
    plan: 'Pro',
    billingCycle: 'Monthly',
    amount: 149,
    status: 'Active',
    startDate: 'Oct 27, 2025',
    renewalDate: 'Nov 27, 2026',
    seatsUsed: 16,
    seatsLimit: 35,
    storageUsedGB: 34,
    storageLimitGB: 75,
    paymentMethod: 'Mastercard ending in 2045',
    autoRenew: true
  },
  {
    id: 'SUB-8980',
    tenantId: 'TEN-8730',
    tenantName: 'Vanguard Dynamics',
    domain: 'vanguarddynamics.globeslot.io',
    contact: 'Alicia Zhang',
    email: 'alicia@vanguarddynamics.com',
    plan: 'Enterprise',
    billingCycle: 'Annual',
    amount: 4990,
    status: 'Active',
    startDate: 'Jun 15, 2025',
    renewalDate: 'Jun 15, 2027',
    seatsUsed: 64,
    seatsLimit: 100,
    storageUsedGB: 154,
    storageLimitGB: 250,
    paymentMethod: 'Wire Transfer / ACH',
    autoRenew: true
  }
]

const initialPlanTiers = [
  {
    id: 'PLAN-STARTER',
    name: 'Starter',
    monthlyPrice: 49,
    annualPrice: 490,
    seats: 'Up to 10 Seats',
    storage: '20 GB Cloud',
    description: 'Essential appointment scheduling and customer booking for solo and boutique practices.',
    features: [
      'Core Scheduling & Calendar Engine',
      'Standard Web Booking Portal',
      'Automated Email Confirmation',
      'Single Location Support',
      'Standard Community SLA'
    ],
    popular: false,
    activeCount: 26,
    badgeColor: 'bg-slate-100 text-slate-700 border-slate-200'
  },
  {
    id: 'PLAN-PRO',
    name: 'Pro',
    monthlyPrice: 149,
    annualPrice: 1490,
    seats: 'Up to 35 Seats',
    storage: '75 GB Cloud',
    description: 'High-performance suite for growing practices requiring custom domains, automated SMS, and team telemetry.',
    features: [
      'Multi-Provider Roster & Shift Matrix',
      'Automated SMS & WhatsApp Reminders',
      'Custom Vanity Subdomain & Branding',
      'Two-way Google & Outlook Sync',
      'Business Hours & Overtime Telemetry',
      'Standard 8-Hour Support SLA'
    ],
    popular: true,
    activeCount: 64,
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200'
  },
  {
    id: 'PLAN-ENTERPRISE',
    name: 'Enterprise',
    monthlyPrice: 499,
    annualPrice: 4990,
    seats: 'Unlimited Seats',
    storage: '500 GB Cloud',
    description: 'Comprehensive compliance and enterprise infrastructure with dedicated compute namespaces and priority SLA.',
    features: [
      'Dedicated Database Namespace & Shard',
      'Custom Webhooks & REST API Integrations',
      'Enterprise Role-Based Access Control',
      'HIPAA & GDPR Compliance Audit Export',
      'Multi-Clinic Unified Billing Control',
      '24/7 Dedicated Account Manager SLA'
    ],
    popular: false,
    activeCount: 38,
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200'
  }
]

const SUB_DATE_OPTIONS = [
  { value: 'ALL', label: 'All Dates' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: 'ytd', label: 'Year to Date' }
]

const SUB_STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'EXPIRING', label: 'Expiring Soon' },
  { value: 'PENDING', label: 'Pending Payment' },
  { value: 'SUSPENDED', label: 'Suspended' }
]

const SUB_PLAN_OPTIONS = [
  { value: 'ALL', label: 'All Plans' },
  { value: 'ENTERPRISE', label: 'Enterprise' },
  { value: 'PRO', label: 'Pro' },
  { value: 'STARTER', label: 'Starter' }
]

export default function SuperAdminDashboardPage() {
  const location = useLocation()
  const isSubscriptions = location.pathname.startsWith('/super-admin/subscriptions')

  const [subscriptions, setSubscriptions] = useState(initialSubscriptions)
  const [planTiers, setPlanTiers] = useState(initialPlanTiers)
  const [subSearchQuery, setSubSearchQuery] = useState('')
  const [subDateRange, setSubDateRange] = useState('ALL')
  const [subStatusFilter, setSubStatusFilter] = useState('ALL')
  const [subPlanFilter, setSubPlanFilter] = useState('ALL')
  const [subCurrentPage, setSubCurrentPage] = useState(1)
  const subPageSize = 6

  const [selectedSub, setSelectedSub] = useState(null)
  const [changePlanSub, setChangePlanSub] = useState(null)
  const [selectedTierForChange, setSelectedTierForChange] = useState('Pro')
  const [isCreatePlanOpen, setIsCreatePlanOpen] = useState(false)
  const [newPlanForm, setNewPlanForm] = useState({
    name: '',
    monthlyPrice: '',
    annualPrice: '',
    seats: '',
    storage: '',
    description: '',
    features: ''
  })
  const [openSubActionId, setOpenSubActionId] = useState(null)
  const [subToast, setSubToast] = useState(null)

  const triggerSubToast = (message, type = 'success') => {
    setSubToast({ message, type })
    setTimeout(() => {
      setSubToast(null)
    }, 3500)
  }

  const handleCreatePlan = (e) => {
    e.preventDefault()
    if (!newPlanForm.name.trim()) return

    const newTier = {
      id: `PLAN-${newPlanForm.name.toUpperCase().replace(/[^A-Z0-9]/g, '')}`,
      name: newPlanForm.name.trim(),
      monthlyPrice: Number(newPlanForm.monthlyPrice) || 99,
      annualPrice: Number(newPlanForm.annualPrice) || 990,
      seats: newPlanForm.seats.trim() || '20 Seats',
      storage: newPlanForm.storage.trim() || '50 GB Cloud',
      description: newPlanForm.description.trim() || 'Custom created subscription tier for specialized organizations.',
      features: newPlanForm.features
        ? newPlanForm.features.split(',').map((f) => f.trim()).filter(Boolean)
        : ['Custom Quota Allocation', 'Standard API Access', 'Email & SMS Telemetry'],
      popular: false,
      activeCount: 0,
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200'
    }

    setPlanTiers((prev) => [...prev, newTier])
    setIsCreatePlanOpen(false)
    setNewPlanForm({
      name: '',
      monthlyPrice: '',
      annualPrice: '',
      seats: '',
      storage: '',
      description: '',
      features: ''
    })
    triggerSubToast(`New plan "${newTier.name}" successfully created!`)
  }

  const handleUpdateSubscriptionTier = (subId, newTier) => {
    const planObj = planTiers.find((p) => p.name.toUpperCase() === newTier.toUpperCase())
    const newPrice = planObj ? planObj.monthlyPrice : 149

    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id === subId) {
          return {
            ...sub,
            plan: newTier,
            amount: sub.billingCycle === 'Annual' ? newPrice * 10 : newPrice
          }
        }
        return sub
      })
    )
    setChangePlanSub(null)
    triggerSubToast(`Subscription tier updated to ${newTier}!`)
  }

  const handleToggleSubStatus = (subId, newStatus) => {
    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id === subId) {
          return { ...sub, status: newStatus }
        }
        return sub
      })
    )
    setOpenSubActionId(null)
    triggerSubToast(`Subscription status updated to ${newStatus}.`)
  }

  const subSummary = useMemo(() => {
    const total = subscriptions.length
    const active = subscriptions.filter((s) => s.status === 'Active').length
    const expiring = subscriptions.filter((s) => s.status === 'Expiring Soon').length
    const pending = subscriptions.filter((s) => s.status === 'Pending Payment').length
    return { total, active, expiring, pending }
  }, [subscriptions])

  const subSummaryCards = [
    {
      label: 'Total Subscriptions',
      value: subSummary.total.toString(),
      trend: '+14.8% vs last month',
      trendType: 'positive',
      icon: CreditCard,
      iconBg: 'bg-blue-50 text-blue-600',
      description: 'Active & pending organizations'
    },
    {
      label: 'Active Subscriptions',
      value: subSummary.active.toString(),
      trend: `${Math.round((subSummary.active / (subSummary.total || 1)) * 100)}% operational`,
      trendType: 'positive',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-600',
      description: 'Current recurring revenue'
    },
    {
      label: 'Expiring Soon',
      value: subSummary.expiring.toString(),
      trend: 'Next 14 days',
      trendType: 'warning',
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-600',
      description: 'Renewal notices dispatched'
    },
    {
      label: 'Pending Payments',
      value: subSummary.pending.toString(),
      trend: '$3,850 awaiting capture',
      trendType: 'danger',
      icon: AlertCircle,
      iconBg: 'bg-rose-50 text-rose-600',
      description: 'Payment retry or manual check'
    }
  ]

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((item) => {
      const q = subSearchQuery.trim().toLowerCase()
      const matchesSearch =
        !q ||
        item.tenantName.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.tenantId.toLowerCase().includes(q)

      const matchesStatus =
        subStatusFilter === 'ALL' ||
        (subStatusFilter === 'ACTIVE' && item.status === 'Active') ||
        (subStatusFilter === 'EXPIRING' && item.status === 'Expiring Soon') ||
        (subStatusFilter === 'PENDING' && item.status === 'Pending Payment') ||
        (subStatusFilter === 'SUSPENDED' && item.status === 'Suspended')

      const matchesPlan =
        subPlanFilter === 'ALL' ||
        item.plan.toUpperCase() === subPlanFilter

      const matchesDate =
        subDateRange === 'ALL' ||
        (subDateRange === '30d' && item.renewalDate.includes('Nov 2026')) ||
        (subDateRange === '7d' && (item.renewalDate.includes('Nov 02') || item.renewalDate.includes('Nov 05'))) ||
        (subDateRange === '90d' && item.renewalDate.includes('2026')) ||
        (subDateRange === 'ytd')

      return matchesSearch && matchesStatus && matchesPlan && matchesDate
    })
  }, [subscriptions, subSearchQuery, subStatusFilter, subPlanFilter, subDateRange])

  const totalSubPages = Math.max(1, Math.ceil(filteredSubscriptions.length / subPageSize))
  const paginatedSubscriptions = useMemo(() => {
    const start = (subCurrentPage - 1) * subPageSize
    return filteredSubscriptions.slice(start, start + subPageSize)
  }, [filteredSubscriptions, subCurrentPage, subPageSize])

  const handleExportSubscriptions = () => {
    const headers = ['Subscription ID', 'Tenant ID', 'Tenant Name', 'Plan', 'Billing Cycle', 'Amount', 'Status', 'Renewal Date']
    const rows = filteredSubscriptions.map((s) => [
      s.id,
      s.tenantId,
      `"${s.tenantName}"`,
      s.plan,
      s.billingCycle,
      s.amount,
      s.status,
      `"${s.renewalDate}"`
    ])
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `globeslot-subscriptions-${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    triggerSubToast('Exported subscriptions CSV successfully!')
  }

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
      const exists = prev.some((t) => t.id === request.id)
      if (exists) return prev
      return [
        {
          id: request.id,
          name: request.businessName,
          domain: `${request.businessName.toLowerCase().replace(/[^a-z0-9]/g, '')}.globeslot.io`,
          contact: request.ownerName,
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

  if (isSubscriptions) {
    return (
      <div className="space-y-6">
        {subToast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
            {subToast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {subToast.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
            {subToast.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            <span>{subToast.message}</span>
            <button
              type="button"
              onClick={() => setSubToast(null)}
              className="ml-2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {isCreatePlanOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <Plus className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Create New Subscription Plan</h3>
                    <p className="text-xs text-slate-400">Define tier parameters, quotas, and pricing</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreatePlanOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreatePlan} className="space-y-3.5 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Plan Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Enterprise Growth, Starter Plus"
                    value={newPlanForm.name}
                    onChange={(e) => setNewPlanForm({ ...newPlanForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Monthly Price ($)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="e.g. 199"
                      value={newPlanForm.monthlyPrice}
                      onChange={(e) => setNewPlanForm({ ...newPlanForm, monthlyPrice: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Annual Price ($)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 1990"
                      value={newPlanForm.annualPrice}
                      onChange={(e) => setNewPlanForm({ ...newPlanForm, annualPrice: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Staff Seat Quota</label>
                    <input
                      type="text"
                      placeholder="e.g. Up to 50 Seats"
                      value={newPlanForm.seats}
                      onChange={(e) => setNewPlanForm({ ...newPlanForm, seats: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Cloud Storage Quota</label>
                    <input
                      type="text"
                      placeholder="e.g. 100 GB Cloud"
                      value={newPlanForm.storage}
                      onChange={(e) => setNewPlanForm({ ...newPlanForm, storage: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Key Features (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Custom Webhooks, Priority SLA, Unlimited SMS"
                    value={newPlanForm.features}
                    onChange={(e) => setNewPlanForm({ ...newPlanForm, features: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Plan Description</label>
                  <textarea
                    rows="2"
                    placeholder="Brief explanation of target organization and capabilities..."
                    value={newPlanForm.description}
                    onChange={(e) => setNewPlanForm({ ...newPlanForm, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 resize-none"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCreatePlanOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-2xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Plan</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {changePlanSub && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                    <CreditCard className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Modify Subscription Tier</h3>
                    <p className="text-xs text-slate-400">{changePlanSub.tenantName} ({changePlanSub.id})</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setChangePlanSub(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2.5 text-xs">
                {planTiers.map((tier) => (
                  <div
                    key={tier.id}
                    onClick={() => setSelectedTierForChange(tier.name)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedTierForChange.toUpperCase() === tier.name.toUpperCase()
                        ? 'border-blue-600 bg-blue-50/50 shadow-2xs'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-slate-900 text-sm">{tier.name} Plan</span>
                      <span className="text-slate-700 font-bold">${tier.monthlyPrice} / month</span>
                    </div>
                    <p className="text-slate-500 text-[11px] mt-1">{tier.description}</p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setChangePlanSub(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateSubscriptionTier(changePlanSub.id, selectedTierForChange)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-2xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Confirm Plan Change</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {selectedSub && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-sm border border-blue-100">
                    {selectedSub.tenantName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{selectedSub.tenantName}</h3>
                    <p className="text-xs text-slate-500 font-mono">{selectedSub.id} • {selectedSub.tenantId}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSub(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Subscription Plan</span>
                  <p className="font-semibold text-slate-800">{selectedSub.plan} Tier</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Billing Interval & Cost</span>
                  <p className="font-semibold text-slate-800">${selectedSub.amount} ({selectedSub.billingCycle})</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Payment Status</span>
                  <p className="font-semibold text-slate-800">{selectedSub.status}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400">Renewal Deadline</span>
                  <p className="font-semibold text-slate-800">{selectedSub.renewalDate}</p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl border border-slate-200/80 bg-white space-y-2">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="font-semibold">Staff Seats Quota</span>
                    <span className="font-medium text-slate-500">{selectedSub.seatsUsed} / {selectedSub.seatsLimit} Seats ({Math.round((selectedSub.seatsUsed / selectedSub.seatsLimit) * 100)}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all"
                      style={{ width: `${Math.min(100, Math.round((selectedSub.seatsUsed / selectedSub.seatsLimit) * 100))}%` }}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200/80 bg-white space-y-2">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="font-semibold">Cloud Storage Usage</span>
                    <span className="font-medium text-slate-500">{selectedSub.storageUsedGB} / {selectedSub.storageLimitGB} GB ({Math.round((selectedSub.storageUsedGB / selectedSub.storageLimitGB) * 100)}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all"
                      style={{ width: `${Math.min(100, Math.round((selectedSub.storageUsedGB / selectedSub.storageLimitGB) * 100))}%` }}
                    />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-600 font-medium">{selectedSub.paymentMethod}</span>
                  </div>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    selectedSub.autoRenew ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' : 'bg-amber-50 text-amber-700 border border-amber-200/50'
                  }`}>
                    {selectedSub.autoRenew ? 'Auto-Renew Active' : 'Manual Renewal'}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setChangePlanSub(selectedSub)
                    setSelectedTierForChange(selectedSub.plan)
                    setSelectedSub(null)
                  }}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  Change Tier
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSub(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-1">
              <Link to="/super-admin" className="hover:text-blue-600 transition-colors">
                Super Admin
              </Link>
              <span>/</span>
              <span className="text-slate-600 font-semibold">
                Subscription & Plan Management
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Subscription & Plan Management
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Configure recurring tier pricing, oversee tenant subscription lifecycles, track renewal deadlines, and monitor platform recurring billing.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCreatePlanOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-98 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Plan</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {subSummaryCards.map((card, idx) => {
            const IconComponent = card.icon
            return (
              <div
                key={idx}
                className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {card.label}
                  </span>
                  <div className={`p-2 rounded-xl ${card.iconBg}`}>
                    <IconComponent className="w-4.5 h-4.5" />
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    {card.value}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                        card.trendType === 'positive'
                          ? 'bg-emerald-50 text-emerald-700'
                          : card.trendType === 'warning'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {card.trendType === 'positive' && <TrendingUp className="w-3 h-3" />}
                      {card.trend}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {card.description}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {planTiers.map((tier) => (
            <div
              key={tier.id}
              className={`p-5 bg-white rounded-2xl border transition-all flex flex-col justify-between relative shadow-2xs ${
                tier.popular ? 'border-blue-300 ring-2 ring-blue-500/10' : 'border-slate-200/80 hover:shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${tier.badgeColor}`}>
                    {tier.name} Tier
                  </span>
                  {tier.popular && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white shadow-2xs">
                      <Sparkles className="w-3 h-3" />
                      Popular
                    </span>
                  )}
                </div>

                <div className="mt-3">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-slate-900">${tier.monthlyPrice}</span>
                    <span className="text-xs text-slate-400 font-medium">/ month</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 min-h-[32px] leading-relaxed">
                    {tier.description}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                    <span>Quota:</span>
                    <span className="font-semibold text-slate-900">{tier.seats}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                    <span>Storage:</span>
                    <span className="font-semibold text-slate-900">{tier.storage}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                  {tier.features.slice(0, 4).map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-600">
                      <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                      <span className="leading-tight">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">{tier.activeCount} Active Tenants</span>
                <button
                  type="button"
                  onClick={() => {
                    setSubPlanFilter(tier.name.toUpperCase())
                    setSubCurrentPage(1)
                  }}
                  className="text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                >
                  View Tenants &rarr;
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-4 relative z-20">
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 text-base">Subscription Overview</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Directory of tenant subscription plans, recurring billing cycles, and payment statuses
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="relative shrink-0">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search by tenant, ID, domain..."
                    value={subSearchQuery}
                    onChange={(e) => {
                      setSubSearchQuery(e.target.value)
                      setSubCurrentPage(1)
                    }}
                    className="h-[34px] pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 w-44 sm:w-48 lg:w-56 transition-all"
                  />
                </div>

                <ThemedSelect
                  icon={Calendar}
                  value={subDateRange}
                  onChange={(val) => {
                    setSubDateRange(val)
                    setSubCurrentPage(1)
                  }}
                  options={SUB_DATE_OPTIONS}
                />

                <ThemedSelect
                  value={subStatusFilter}
                  onChange={(val) => {
                    setSubStatusFilter(val)
                    setSubCurrentPage(1)
                  }}
                  options={SUB_STATUS_OPTIONS}
                />

                <ThemedSelect
                  value={subPlanFilter}
                  onChange={(val) => {
                    setSubPlanFilter(val)
                    setSubCurrentPage(1)
                  }}
                  options={SUB_PLAN_OPTIONS}
                />

                <button
                  type="button"
                  onClick={handleExportSubscriptions}
                  className="h-[34px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Export</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden min-h-[300px]">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5">Tenant Organization</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">Subscription ID</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">Plan Tier</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">Billing Cycle</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">Amount</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">Renewal Date</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">Payment Status</th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedSubscriptions.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-5 py-14 text-center">
                        <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                            <SearchX className="w-6 h-6" />
                          </div>
                          <h4 className="text-sm font-bold text-slate-900">No subscriptions found</h4>
                          <p className="text-xs text-slate-500 mt-1 text-center">
                            No subscriptions match your search criteria or active filters. Try adjusting query terms.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setSubSearchQuery('')
                              setSubDateRange('ALL')
                              setSubStatusFilter('ALL')
                              setSubPlanFilter('ALL')
                              setSubCurrentPage(1)
                            }}
                            className="mt-4 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                          >
                            Reset All Filters
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedSubscriptions.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-100">
                              {sub.tenantName.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900 whitespace-nowrap">{sub.tenantName}</div>
                              <div className="text-[11px] text-slate-400 whitespace-nowrap">{sub.domain}</div>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 text-center font-mono text-slate-700 text-xs whitespace-nowrap">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-medium whitespace-nowrap">
                            {sub.id}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                              sub.plan === 'Enterprise'
                                ? 'bg-purple-50 text-purple-700 border border-purple-200/50'
                                : sub.plan === 'Pro'
                                  ? 'bg-blue-50 text-blue-700 border border-blue-200/50'
                                  : 'bg-slate-100 text-slate-700 border border-slate-200/50'
                            }`}
                          >
                            {sub.plan}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap text-slate-600 font-medium">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-slate-50 text-slate-600 border border-slate-200/50 text-[11px] whitespace-nowrap">
                            {sub.billingCycle}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap font-semibold text-slate-900">
                          ${sub.amount.toLocaleString()} <span className="text-[11px] text-slate-400 font-normal">/{sub.billingCycle === 'Annual' ? 'yr' : 'mo'}</span>
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap text-slate-500 font-medium">
                          {sub.renewalDate}
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                              sub.status === 'Active'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50'
                                : sub.status === 'Expiring Soon'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200/50'
                                  : sub.status === 'Pending Payment'
                                    ? 'bg-rose-50 text-rose-700 border border-rose-200/50'
                                    : 'bg-slate-100 text-slate-700 border border-slate-200/50'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                sub.status === 'Active'
                                  ? 'bg-emerald-500'
                                  : sub.status === 'Expiring Soon'
                                    ? 'bg-amber-500'
                                    : sub.status === 'Pending Payment'
                                      ? 'bg-rose-500'
                                      : 'bg-slate-400'
                              }`}
                            />
                            {sub.status}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="relative inline-block text-left">
                            <button
                              type="button"
                              onClick={() => setOpenSubActionId(openSubActionId === sub.id ? null : sub.id)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                                openSubActionId === sub.id
                                  ? 'border-blue-400 bg-blue-50/70 text-blue-700 shadow-xs ring-2 ring-blue-100'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs'
                              }`}
                              aria-label={`Actions for ${sub.tenantName}`}
                            >
                              <span>Actions</span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                                  openSubActionId === sub.id ? 'rotate-180 text-blue-600' : ''
                                }`}
                              />
                            </button>

                            {openSubActionId === sub.id && (
                              <>
                                <div className="fixed inset-0 z-30" onClick={() => setOpenSubActionId(null)} />
                                <div className="absolute right-0 w-48 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-40 text-xs animate-in fade-in zoom-in-95 mt-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedSub(sub)
                                      setOpenSubActionId(null)
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                                    <span>View Details</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setChangePlanSub(sub)
                                      setSelectedTierForChange(sub.plan)
                                      setOpenSubActionId(null)
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium cursor-pointer"
                                  >
                                    <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Change Plan Tier</span>
                                  </button>
                                  {sub.status !== 'Active' ? (
                                    <button
                                      type="button"
                                      onClick={() => handleToggleSubStatus(sub.id, 'Active')}
                                      className="w-full flex items-center gap-2.5 px-3 py-2 text-emerald-600 hover:bg-emerald-50 font-medium cursor-pointer"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5 text-emerald-500" />
                                      <span>Mark Paid / Active</span>
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleToggleSubStatus(sub.id, 'Pending Payment')}
                                      className="w-full flex items-center gap-2.5 px-3 py-2 text-amber-600 hover:bg-amber-50 font-medium cursor-pointer"
                                    >
                                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                                      <span>Request Payment</span>
                                    </button>
                                  )}
                                  <div className="my-1 border-t border-slate-100" />
                                  <button
                                    type="button"
                                    onClick={() => handleToggleSubStatus(sub.id, 'Suspended')}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 text-rose-600 hover:bg-rose-50 font-medium cursor-pointer"
                                  >
                                    <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Suspend Billing</span>
                                  </button>
                                </div>
                              </>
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
              Showing <span className="font-semibold text-slate-700">{filteredSubscriptions.length === 0 ? 0 : (subCurrentPage - 1) * subPageSize + 1}</span> to{' '}
              <span className="font-semibold text-slate-700">{Math.min(subCurrentPage * subPageSize, filteredSubscriptions.length)}</span> of{' '}
              <span className="font-semibold text-slate-700">{filteredSubscriptions.length}</span> subscriptions
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <button
                type="button"
                disabled={subCurrentPage === 1}
                onClick={() => setSubCurrentPage((prev) => Math.max(1, prev - 1))}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {Array.from({ length: totalSubPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setSubCurrentPage(pageNum)}
                  className={`min-w-[32px] h-[32px] rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    subCurrentPage === pageNum
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                disabled={subCurrentPage >= totalSubPages}
                onClick={() => setSubCurrentPage((prev) => Math.min(totalSubPages, prev + 1))}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }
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
            to="/super-admin/tenants"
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
          to="/super-admin/tenants"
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
          <ThemedSelect
            icon={Calendar}
            value={dateRange}
            onChange={(val) => setDateRange(val)}
            options={DATE_RANGE_OPTIONS}
          />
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
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-20">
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
                  <ThemedSelect
                    value={statusFilter}
                    onChange={(val) => {
                      setStatusFilter(val)
                      setCurrentPage(1)
                    }}
                    options={STATUS_FILTER_OPTIONS}
                  />

                  <ThemedSelect
                    value={planFilter}
                    onChange={(val) => {
                      setPlanFilter(val)
                      setCurrentPage(1)
                    }}
                    options={PLAN_FILTER_OPTIONS}
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5">Business Name</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">Tenant ID</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">Registration Date</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">Subscription Plan</th>
                    <th className="px-5 py-3.5 text-center whitespace-nowrap">Status</th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">
                      <span className="sr-only">Actions</span>
                    </th>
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
                              <div className="font-semibold text-slate-900 whitespace-nowrap">{tenant.name}</div>
                              <div className="text-[11px] text-slate-400 whitespace-nowrap">{tenant.domain}</div>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 text-center font-mono text-slate-700 text-xs whitespace-nowrap">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-medium whitespace-nowrap">
                            {tenant.id}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-center text-slate-500 font-medium whitespace-nowrap">
                          {tenant.registrationDate}
                        </td>

                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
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

                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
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
                to="/super-admin/tenants"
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
              to="/super-admin/tenants"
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

            <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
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
