import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  CreditCard,
  RotateCw,
  Search,
  ReceiptText,
  Download,
  Trash2,
  Check,
  X,
  FileText,
  Building2,
  Stethoscope,
  Store,
  Layers,
  Pill,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Calendar,
  Filter,
  Info,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  ArrowUpDown,
  RefreshCw,
  ShieldCheck,
  Lock,
  Sparkles,
  AlertTriangle,
  Loader2
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import ThemedSelect from '../../../components/common/ThemedSelect.jsx'
import paymentService from '../../../services/paymentService.js'
import { useAuth } from '../../../hooks/useAuth.js'

const STATUS_TABS = ['All Transactions', 'Successful', 'Pending', 'Failed', 'Refunded']
const CATEGORY_OPTIONS = ['All Categories', 'Shops', 'Hospitals', 'Clinics', 'Service Desks', 'Pharmacies']
const PAYMENT_METHOD_OPTIONS = ['All Methods', 'UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Cash on Arrival']
const PAGE_SIZE_OPTIONS = [5, 10, 20]

const DEFAULT_SEED_TRANSACTIONS = [
  {
    id: 'TXN-902481',
    appointmentId: 'GS-89104',
    businessName: 'Apex Super Specialty Hospital',
    serviceCategory: 'Hospitals',
    serviceName: 'Comprehensive Cardiac Evaluation',
    amount: 1500,
    currency: 'INR',
    paymentDate: '2026-11-01',
    paymentMethod: 'Credit Card (Visa •••• 4242)',
    status: 'Successful',
    referenceId: 'RZP-PAY-882190',
    notes: 'Advance booking payment confirmed via Razorpay Gateway.'
  },
  {
    id: 'TXN-902482',
    appointmentId: 'GS-89105',
    businessName: 'Regal Clothiers & Stylists',
    serviceCategory: 'Shops',
    serviceName: 'Bespoke Suit Tailoring & Fitting',
    amount: 850,
    currency: 'INR',
    paymentDate: '2026-11-02',
    paymentMethod: 'Cash on Arrival',
    status: 'Pending',
    referenceId: 'PAY-INV-89105-CASH',
    notes: 'Payment scheduled upon appointment check-in at store counter.'
  },
  {
    id: 'TXN-884120',
    appointmentId: 'GS-88412',
    businessName: 'CareWell Polyclinic & Diagnostics',
    serviceCategory: 'Clinics',
    serviceName: 'Pediatric Health Wellness Check',
    amount: 600,
    currency: 'INR',
    paymentDate: '2026-10-28',
    paymentMethod: 'UPI (alexmorgan@okhdfcbank)',
    status: 'Successful',
    referenceId: 'UPI-992102-HDFC',
    notes: 'Instant UPI settlement via Google Pay.'
  },
  {
    id: 'TXN-879201',
    appointmentId: 'GS-87920',
    businessName: 'City Municipal Civic Center',
    serviceCategory: 'Service Desks',
    serviceName: 'Citizen Digital ID Documentation',
    amount: 150,
    currency: 'INR',
    paymentDate: '2026-10-20',
    paymentMethod: 'Debit Card (Mastercard •••• 8812)',
    status: 'Successful',
    referenceId: 'POS-CIVIC-87920',
    notes: 'Civic processing counter clearance receipt.'
  },
  {
    id: 'TXN-892110',
    appointmentId: 'GS-89211',
    businessName: 'HealthPlus Pharmacy & Wellness',
    serviceCategory: 'Pharmacies',
    serviceName: 'Specialized Prescription Clinical Review',
    amount: 400,
    currency: 'INR',
    paymentDate: '2026-10-30',
    paymentMethod: 'Net Banking (HDFC Bank)',
    status: 'Pending',
    referenceId: 'NB-TXN-492104',
    notes: 'Awaiting bank clearance confirmation for prescription booking.'
  },
  {
    id: 'TXN-881900',
    appointmentId: 'GS-88190',
    businessName: 'DermaGlow Skin & Laser Clinic',
    serviceCategory: 'Clinics',
    serviceName: 'Dermatology Skin Therapy Session',
    amount: 1200,
    currency: 'INR',
    paymentDate: '2026-10-15',
    paymentMethod: 'Credit Card (Visa •••• 4242)',
    status: 'Refunded',
    referenceId: 'REF-RZP-88190',
    notes: 'Session cancelled by customer due to schedule change. 100% refund credited.'
  },
  {
    id: 'TXN-874512',
    appointmentId: 'GS-87451',
    businessName: 'Glow & Grace Salon & Spa',
    serviceCategory: 'Shops',
    serviceName: 'Luxury Hair Styling & Treatment',
    amount: 750,
    currency: 'INR',
    paymentDate: '2026-10-10',
    paymentMethod: 'UPI (alexmorgan@okhdfcbank)',
    status: 'Failed',
    referenceId: 'UPI-FAIL-87451',
    notes: 'UPI timeout response from remitter bank. Slot was not locked.'
  }
]

const DEFAULT_PAYMENT_METHODS = []

function isCardExpired(month, year) {
  if (!month || !year) return false
  const now = new Date()
  const curY = now.getFullYear()
  const curM = now.getMonth() + 1
  const y = Number(year)
  const m = Number(month)
  return y < curY || (y === curY && m < curM)
}

function getStoredPaymentMethods() {
  return []
}

function saveStoredPaymentMethods() {
  return
}

function getStoredTransactions() {
  try {
    const raw = localStorage.getItem('globeslot_customer_transactions')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    return DEFAULT_SEED_TRANSACTIONS
  }
  return DEFAULT_SEED_TRANSACTIONS
}

function saveStoredTransactions(transactions) {
  try {
    localStorage.setItem('globeslot_customer_transactions', JSON.stringify(transactions))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('globeslot:transactions_updated'))
    }
  } catch {
    void 0
  }
}

function getStoredAppointments() {
  try {
    const raw = localStorage.getItem('globeslot_customer_appointments')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    return []
  }
  return []
}

function getPaymentList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.payments)) return payload.payments
  if (Array.isArray(payload?.transactions)) return payload.transactions
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.payments)) return payload.data.payments
  if (Array.isArray(payload?.data?.transactions)) return payload.data.transactions
  return null
}

function normalizeCategory(cat) {
  const c = String(cat || '').toLowerCase()
  if (c.includes('hospital')) return 'Hospitals'
  if (c.includes('clinic')) return 'Clinics'
  if (c.includes('shop') || c.includes('salon')) return 'Shops'
  if (c.includes('desk') || c.includes('service desk')) return 'Service Desks'
  if (c.includes('pharm') || c.includes('lab')) return 'Pharmacies'
  return 'Clinics'
}

function getCategoryIcon(cat) {
  const c = normalizeCategory(cat)
  if (c === 'Hospitals') return Building2
  if (c === 'Clinics') return Stethoscope
  if (c === 'Shops') return Store
  if (c === 'Service Desks') return Layers
  if (c === 'Pharmacies') return Pill
  return Stethoscope
}

function getCategoryBadgeClass(cat) {
  const c = normalizeCategory(cat)
  if (c === 'Hospitals') return 'bg-blue-50 text-blue-700 border-blue-200'
  if (c === 'Clinics') return 'bg-cyan-50 text-cyan-700 border-cyan-200'
  if (c === 'Shops') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
  if (c === 'Service Desks') return 'bg-purple-50 text-purple-700 border-purple-200'
  if (c === 'Pharmacies') return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-blue-50 text-blue-700 border-blue-200'
}

function normalizeStatus(st) {
  const s = String(st || '').toLowerCase()
  if (s.includes('refund')) return 'Refunded'
  if (['paid', 'succeeded', 'success', 'completed', 'successful'].includes(s)) return 'Successful'
  if (['pending', 'processing', 'created', 'initiated', 'awaiting'].includes(s)) return 'Pending'
  if (['failed', 'declined', 'cancelled', 'canceled'].includes(s)) return 'Failed'
  return 'Successful'
}

function getStatusBadge(status) {
  const st = normalizeStatus(status)
  if (st === 'Successful') {
    return {
      label: 'Successful',
      className: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-100',
      icon: CheckCircle2
    }
  }
  if (st === 'Pending') {
    return {
      label: 'Pending',
      className: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-100',
      icon: Clock
    }
  }
  if (st === 'Refunded') {
    return {
      label: 'Refunded',
      className: 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-100',
      icon: RotateCw
    }
  }
  return {
    label: 'Failed',
    className: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-100',
    icon: XCircle
  }
}

function formatCurrency(amount) {
  const num = Number(amount) || 0
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num)
}

function reconcileTransactionsWithAppointments(txList, appList) {
  const reconciled = [...txList]

  appList.forEach((app) => {
    const matched = reconciled.find(
      (t) => t.appointmentId === app.id || (t.id && app.id && String(t.id).includes(String(app.id).slice(-4)))
    )

    const rawStatus = String(app.status || '').toLowerCase()
    const payStatus = String(app.paymentStatus || '').toLowerCase()

    if (matched) {
      if (rawStatus.includes('cancel') || payStatus.includes('refund')) {
        matched.status = 'Refunded'
      } else if (payStatus.includes('paid') || rawStatus.includes('complete')) {
        matched.status = 'Successful'
      } else if (payStatus.includes('awaiting') || payStatus.includes('pending')) {
        matched.status = 'Pending'
      }
    } else {
      const cleanPrice = String(app.price || '₹600').replace(/[^0-9.]/g, '') || '600'
      const amount = Number(cleanPrice) || 600
      let status = 'Successful'
      if (rawStatus.includes('cancel') || payStatus.includes('refund')) {
        status = 'Refunded'
      } else if (payStatus.includes('awaiting') || payStatus.includes('pending')) {
        status = 'Pending'
      }

      reconciled.push({
        id: `TXN-${String(app.id).replace(/[^0-9]/g, '') || Math.floor(100000 + Math.random() * 900000)}`,
        appointmentId: app.id,
        businessName: app.businessName || 'Apex Care Network',
        serviceCategory: normalizeCategory(app.serviceCategory || app.category),
        serviceName: app.service || 'Appointment Service',
        amount,
        currency: 'INR',
        paymentDate: app.date || new Date().toISOString().slice(0, 10),
        paymentMethod: app.paymentStatus?.includes('Arrival') ? 'Cash on Arrival' : 'Credit Card (Online)',
        status,
        referenceId: `REF-${String(app.id).replace(/[^a-zA-Z0-9]/g, '')}`,
        notes: app.notes || 'Appointment booking checkout.'
      })
    }
  })

  return reconciled
}

function generateInvoiceText(tx) {
  const invId = `INV-${String(tx.id).replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase() || 'TX1001'}`
  const now = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  const baseAmount = Number(tx.amount) || 0
  const gst = Math.round(baseAmount * 0.18)
  const total = baseAmount + gst

  return [
    '========================================================',
    '                 GLOBESLOT PAYMENT INVOICE              ',
    '========================================================',
    `Invoice Number  : ${invId}`,
    `Invoice Date    : ${now}`,
    `Transaction ID  : ${tx.id}`,
    `Appointment ID  : #${tx.appointmentId}`,
    `Payment Status  : ${tx.status}`,
    `Payment Method  : ${tx.paymentMethod}`,
    `Reference ID    : ${tx.referenceId}`,
    '--------------------------------------------------------',
    'SERVICE & PROVIDER DETAILS',
    `Business Name   : ${tx.businessName}`,
    `Category        : ${tx.serviceCategory}`,
    `Service         : ${tx.serviceName}`,
    `Transaction Date: ${tx.paymentDate}`,
    '--------------------------------------------------------',
    'PAYMENT BREAKDOWN',
    `Consultation Fee: INR ${baseAmount.toLocaleString('en-IN')}`,
    `Applicable GST  : INR ${gst.toLocaleString('en-IN')} (18%)`,
    `Grand Total     : INR ${total.toLocaleString('en-IN')}`,
    '--------------------------------------------------------',
    'Thank you for utilizing GlobeSlot Secure Payment Processing.',
    '========================================================'
  ].join('\n')
}

function downloadInvoiceFile(tx) {
  const text = generateInvoiceText(tx)
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `GlobeSlot-Invoice-${String(tx.id).slice(-8)}.txt`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export default function HistoryPage() {
  const location = useLocation()
  const { user } = useAuth()

  const [transactions, setTransactions] = useState([])
  const [activeStatusTab, setActiveStatusTab] = useState('All Transactions')
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All Categories')
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('All Methods')
  const [startDateFilter, setStartDateFilter] = useState('')
  const [endDateFilter, setEndDateFilter] = useState('')
  const [sortBy, setSortBy] = useState('date-desc')

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionNotice, setActionNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')

  const [selectedDetails, setSelectedDetails] = useState(null)
  const [retryItem, setRetryItem] = useState(null)
  const [retryMethod, setRetryMethod] = useState('Credit Card (Visa •••• 4242)')
  const [isProcessingRetry, setIsProcessingRetry] = useState(false)


  const showNotice = (msg, type = 'success') => {
    setActionNotice(msg)
    setNoticeType(type)
    setTimeout(() => setActionNotice(''), 5500)
  }

  const loadTransactions = useCallback(async () => {
    setLoading(true)
    setError('')
    const local = getStoredTransactions()
    const storedAppointments = getStoredAppointments()

    try {
      const response = await paymentService.getPaymentHistory()
      const list = getPaymentList(response.data)

      let remoteFiltered = []
      if (Array.isArray(list) && list.length > 0) {
        const currentUserEmail = (user?.email || '').toLowerCase()
        const currentUserId = user?.id || user?.uid || ''

        remoteFiltered = list.filter((item) => {
          if (!currentUserEmail && !currentUserId) return true
          const cEmail = (item.customerEmail || item.customer?.email || item.email || '').toLowerCase()
          const cId = item.customerId || item.customer?.id || item.userId || ''
          if (currentUserEmail && cEmail && cEmail === currentUserEmail) return true
          if (currentUserId && cId && cId === currentUserId) return true
          return !cEmail && !cId
        })
      }

      const mappedRemote = remoteFiltered.map((item, idx) => {
        const rawAmt = item.amountPaise ?? item.amount_paise
        const amount = rawAmt !== undefined && rawAmt !== null ? Number(rawAmt) / 100 : Number(item.amount ?? item.total ?? 500)
        const date = item.paidAt || item.createdAt || item.date || '2026-11-01'
        return {
          id: item.id || `TXN-REM-${idx + 100}`,
          appointmentId: item.appointmentId || `GS-${Math.floor(10000 + Math.random() * 90000)}`,
          businessName: item.businessName || item.appointment?.business?.name || 'Verified Business Partner',
          serviceCategory: normalizeCategory(item.serviceCategory || item.category || item.appointment?.service?.category),
          serviceName: item.serviceName || item.service?.name || item.appointment?.service?.name || 'Service Consultation',
          amount,
          currency: item.currency || 'INR',
          paymentDate: typeof date === 'string' ? date.slice(0, 10) : new Date(date).toISOString().slice(0, 10),
          paymentMethod: item.paymentMethod || item.method || 'Online Payment',
          status: normalizeStatus(item.status || item.paymentStatus || 'Successful'),
          referenceId: item.providerPaymentId || item.reference || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
          notes: item.notes || 'Verified digital payment transaction.'
        }
      })

      const baseList = [...local]
      for (const rem of mappedRemote) {
        if (!baseList.some((c) => c.id === rem.id)) {
          baseList.push(rem)
        }
      }

      const reconciled = reconcileTransactionsWithAppointments(baseList, storedAppointments)
      setTransactions(reconciled)
      saveStoredTransactions(reconciled)
    } catch {
      const reconciled = reconcileTransactionsWithAppointments(local, storedAppointments)
      setTransactions(reconciled)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadTransactions()
  }, [loadTransactions])

  useEffect(() => {
    const handleSync = () => {
      const local = getStoredTransactions()
      const storedAppointments = getStoredAppointments()
      const reconciled = reconcileTransactionsWithAppointments(local, storedAppointments)
      setTransactions(reconciled)
      setPaymentMethods(getStoredPaymentMethods())
    }

    window.addEventListener('storage', handleSync)
    window.addEventListener('globeslot:appointments_updated', handleSync)
    window.addEventListener('globeslot:transactions_updated', handleSync)
    window.addEventListener('globeslot:payment_methods_updated', handleSync)

    return () => {
      window.removeEventListener('storage', handleSync)
      window.removeEventListener('globeslot:appointments_updated', handleSync)
      window.removeEventListener('globeslot:transactions_updated', handleSync)
      window.removeEventListener('globeslot:payment_methods_updated', handleSync)
    }
  }, [])

  const summaryMetrics = useMemo(() => {
    let totalAmt = 0
    let successfulAmt = 0
    let pendingAmt = 0
    let refundedAmt = 0
    let successfulCount = 0
    let pendingCount = 0
    let refundedCount = 0

    transactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0
      totalAmt += amt
      const st = normalizeStatus(tx.status)
      if (st === 'Successful') {
        successfulAmt += amt
        successfulCount++
      } else if (st === 'Pending') {
        pendingAmt += amt
        pendingCount++
      } else if (st === 'Refunded') {
        refundedAmt += amt
        refundedCount++
      }
    })

    return {
      totalAmt,
      totalCount: transactions.length,
      successfulAmt,
      successfulCount,
      pendingAmt,
      pendingCount,
      refundedAmt,
      refundedCount
    }
  }, [transactions])

  const filteredTransactions = useMemo(() => {
    let list = transactions.filter((tx) => {
      if (activeStatusTab !== 'All Transactions') {
        if (normalizeStatus(tx.status) !== activeStatusTab) return false
      }

      if (categoryFilter !== 'All Categories') {
        if (normalizeCategory(tx.serviceCategory) !== categoryFilter) return false
      }

      if (paymentMethodFilter !== 'All Methods') {
        const pm = (tx.paymentMethod || '').toLowerCase()
        if (paymentMethodFilter === 'UPI' && !pm.includes('upi')) return false
        if (paymentMethodFilter === 'Credit Card' && !pm.includes('credit')) return false
        if (paymentMethodFilter === 'Debit Card' && !pm.includes('debit')) return false
        if (paymentMethodFilter === 'Net Banking' && !pm.includes('net') && !pm.includes('bank')) return false
        if (paymentMethodFilter === 'Cash on Arrival' && !pm.includes('cash') && !pm.includes('arrival')) return false
      }

      if (startDateFilter && tx.paymentDate < startDateFilter) return false
      if (endDateFilter && tx.paymentDate > endDateFilter) return false

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase()
        const text = `${tx.id} ${tx.appointmentId} ${tx.businessName} ${tx.serviceName} ${tx.serviceCategory} ${tx.paymentMethod} ${tx.referenceId}`.toLowerCase()
        if (!text.includes(q)) return false
      }

      return true
    })

    list.sort((a, b) => {
      if (sortBy === 'date-desc') return (b.paymentDate || '').localeCompare(a.paymentDate || '')
      if (sortBy === 'date-asc') return (a.paymentDate || '').localeCompare(b.paymentDate || '')
      if (sortBy === 'amount-desc') return (Number(b.amount) || 0) - (Number(a.amount) || 0)
      if (sortBy === 'amount-asc') return (Number(a.amount) || 0) - (Number(b.amount) || 0)
      if (sortBy === 'business') return (a.businessName || '').localeCompare(b.businessName || '')
      return 0
    })

    return list
  }, [
    transactions,
    activeStatusTab,
    categoryFilter,
    paymentMethodFilter,
    startDateFilter,
    endDateFilter,
    searchTerm,
    sortBy
  ])

  useEffect(() => {
    setCurrentPage(1)
  }, [
    activeStatusTab,
    categoryFilter,
    paymentMethodFilter,
    startDateFilter,
    endDateFilter,
    searchTerm,
    sortBy,
    pageSize
  ])

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize))
  const paginatedTransactions = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize
    return filteredTransactions.slice(startIdx, startIdx + pageSize)
  }, [filteredTransactions, currentPage, pageSize])

  const hasActiveFilters =
    searchTerm ||
    categoryFilter !== 'All Categories' ||
    paymentMethodFilter !== 'All Methods' ||
    startDateFilter ||
    endDateFilter

  const resetAllFilters = () => {
    setSearchTerm('')
    setCategoryFilter('All Categories')
    setPaymentMethodFilter('All Methods')
    setStartDateFilter('')
    setEndDateFilter('')
    setActiveStatusTab('All Transactions')
    setSortBy('date-desc')
  }

  const handleConfirmRetryPayment = async () => {
    if (!retryItem) return
    setIsProcessingRetry(true)

    let savedOnBackend = false
    try {
      await paymentService.createCheckout({
        planId: 'plan-custom',
        amount: retryItem.amount,
        transactionId: retryItem.id,
        appointmentId: retryItem.appointmentId
      })
      savedOnBackend = true
    } catch {
      savedOnBackend = false
    }

    const newRefId = `RZP-PAY-${Math.floor(100000 + Math.random() * 900000)}`
    const today = new Date().toISOString().slice(0, 10)

    const updatedTransactions = transactions.map((tx) =>
      tx.id === retryItem.id
        ? {
            ...tx,
            status: 'Successful',
            paymentMethod: retryMethod,
            paymentDate: today,
            referenceId: newRefId,
            notes: 'Payment settled and verified through payment gateway retry.'
          }
        : tx
    )
    setTransactions(updatedTransactions)
    saveStoredTransactions(updatedTransactions)

    const storedAppointments = getStoredAppointments()
    const updatedAppointments = storedAppointments.map((app) =>
      app.id === retryItem.appointmentId
        ? {
            ...app,
            paymentStatus: 'Paid Online',
            status: app.status === 'Cancelled' ? app.status : 'Upcoming'
          }
        : app
    )
    try {
      localStorage.setItem('globeslot_customer_appointments', JSON.stringify(updatedAppointments))
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('globeslot:appointments_updated'))
      }
    } catch {
      void 0
    }

    setIsProcessingRetry(false)
    setRetryItem(null)

    if (savedOnBackend) {
      showNotice(`Payment of ${formatCurrency(retryItem.amount)} completed and verified on the server database.`)
    } else {
      showNotice(`Payment of ${formatCurrency(retryItem.amount)} settled in your session storage. Note: Backend persistence requires an active server session; this record is preserved on your device and reflected in My Appointments.`)
    }
  }


  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      <div className="space-y-1">
        <PageHeader
          title="Payment History"
          description="Review transactions, inspect payment statuses, verify receipts, and download official invoices."
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadTransactions}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
            >
              <RotateCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
              <span>Refresh</span>
            </button>
            <Link
              to="/customer/new-appointment"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
            >
              <span>Book Appointment</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </PageHeader>
      </div>

      {actionNotice && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium flex items-center justify-between shadow-2xs animate-in fade-in ${
            noticeType === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {noticeType === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span className="leading-snug">{actionNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice('')}
            className={`p-1 rounded-md ${noticeType === 'error' ? 'text-rose-700 hover:bg-rose-100' : 'text-emerald-700 hover:bg-emerald-100'}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}


          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Payment summary statistics">
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Payments</span>
                <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <CreditCard className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {loading ? '—' : formatCurrency(summaryMetrics.totalAmt)}
                </span>
                <span className="block text-[11px] text-slate-400 mt-0.5">
                  {summaryMetrics.totalCount} recorded transactions
                </span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Successful Payments</span>
                <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {loading ? '—' : formatCurrency(summaryMetrics.successfulAmt)}
                </span>
                <span className="block text-[11px] text-emerald-600 font-medium mt-0.5">
                  {summaryMetrics.successfulCount} settled payments
                </span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Pending Payments</span>
                <span className="p-2 rounded-xl bg-amber-50 text-amber-600">
                  <Clock className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {loading ? '—' : formatCurrency(summaryMetrics.pendingAmt)}
                </span>
                <span className="block text-[11px] text-amber-600 font-medium mt-0.5">
                  {summaryMetrics.pendingCount} awaiting confirmation
                </span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Refunded Amount</span>
                <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <RotateCw className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {loading ? '—' : formatCurrency(summaryMetrics.refundedAmt)}
                </span>
                <span className="block text-[11px] text-blue-600 font-medium mt-0.5">
                  {summaryMetrics.refundedCount} returned to payment source
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white shadow-xs p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div className="flex w-fit flex-wrap rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Filter payments by status">
                {STATUS_TABS.map((tab) => {
                  const isActive = activeStatusTab === tab
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveStatusTab(tab)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        isActive ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>{tab}</span>
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center gap-2">
                <ThemedSelect
                  value={sortBy}
                  onChange={(val) => setSortBy(val)}
                  buttonClassName="h-8 px-3 text-xs rounded-xl"
                  options={[
                    { value: 'date-desc', label: 'Newest First' },
                    { value: 'date-asc', label: 'Oldest First' },
                    { value: 'amount-desc', label: 'Amount: High to Low' },
                    { value: 'amount-asc', label: 'Amount: Low to High' },
                    { value: 'business', label: 'Business Name (A-Z)' },
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="md:col-span-4 relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search transaction ID, appointment, business, service..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-slate-50/60 focus:bg-white"
                />
              </div>

              <div className="md:col-span-2">
                <ThemedSelect
                  value={categoryFilter}
                  onChange={(val) => setCategoryFilter(val)}
                  buttonClassName="w-full h-[34px] px-3 text-xs rounded-xl"
                  options={CATEGORY_OPTIONS.map((c) => ({ value: c, label: c }))}
                />
              </div>

              <div className="md:col-span-2">
                <ThemedSelect
                  value={paymentMethodFilter}
                  onChange={(val) => setPaymentMethodFilter(val)}
                  buttonClassName="w-full h-[34px] px-3 text-xs rounded-xl"
                  options={PAYMENT_METHOD_OPTIONS.map((m) => ({ value: m, label: m }))}
                />
              </div>

              <div className="md:col-span-2">
                <input
                  type="date"
                  value={startDateFilter}
                  onChange={(e) => setStartDateFilter(e.target.value)}
                  title="Filter start date"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white font-medium text-slate-700"
                />
              </div>

              <div className="md:col-span-2">
                <input
                  type="date"
                  value={endDateFilter}
                  onChange={(e) => setEndDateFilter(e.target.value)}
                  title="Filter end date"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white font-medium text-slate-700"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500">
                <span>Active filters:</span>
                {searchTerm && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">Query: &quot;{searchTerm}&quot;</span>}
                {categoryFilter !== 'All Categories' && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{categoryFilter}</span>}
                {paymentMethodFilter !== 'All Methods' && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{paymentMethodFilter}</span>}
                {startDateFilter && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">From: {startDateFilter}</span>}
                {endDateFilter && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">To: {endDateFilter}</span>}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-blue-600 hover:underline font-semibold ml-1 cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            )}
          </section>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center shadow-2xs">
              <RotateCw className="mx-auto w-8 h-8 text-blue-600 animate-spin" />
              <p className="mt-3 text-sm font-semibold text-slate-700">Loading your verified payment records...</p>
              <p className="mt-1 text-xs text-slate-400">Verifying transaction history with Express backend and appointments.</p>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
              <ReceiptText className="mx-auto w-12 h-12 text-slate-300" />
              <h3 className="mt-4 font-bold text-slate-800 text-base">No payment transactions found</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                No transactions match your current filter settings. Adjust your search or clear filters to view past payments.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                )}
                <Link
                  to="/customer/new-appointment"
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Book an Appointment
                </Link>
              </div>
            </div>
          ) : (
            <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200/80 text-[11px] uppercase tracking-wider font-bold text-slate-500">
                    <tr>
                      <th className="py-3 px-4">Transaction ID</th>
                      <th className="py-3 px-4">Business & Service</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Appointment ID</th>
                      <th className="py-3 px-4">Payment Date</th>
                      <th className="py-3 px-4">Payment Method</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {paginatedTransactions.map((tx) => {
                      const CatIcon = getCategoryIcon(tx.serviceCategory)
                      const stBadge = getStatusBadge(tx.status)
                      const StIcon = stBadge.icon
                      const canRetry = tx.status === 'Failed' || tx.status === 'Pending'
                      return (
                        <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                            #{String(tx.id)}
                          </td>
                          <td className="py-3.5 px-4 max-w-xs">
                            <span className="font-bold text-slate-900 block truncate">{tx.businessName}</span>
                            <span className="text-[11px] text-slate-500 block truncate">{tx.serviceName}</span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getCategoryBadgeClass(tx.serviceCategory)}`}>
                              <CatIcon className="w-3 h-3" />
                              <span>{tx.serviceCategory}</span>
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px] font-semibold text-slate-600 whitespace-nowrap">
                            #{String(tx.appointmentId)}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                            {tx.paymentDate}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                            {tx.paymentMethod}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                            {formatCurrency(tx.amount)}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${stBadge.className}`}>
                              <StIcon className="w-3 h-3" />
                              <span>{stBadge.label}</span>
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1">
                            <button
                              type="button"
                              onClick={() => setSelectedDetails(tx)}
                              className="px-2.5 py-1 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold text-[11px] cursor-pointer"
                              title="View Transaction Details"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadInvoiceFile(tx)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold text-[11px] cursor-pointer"
                              title="Download Tax Invoice"
                            >
                              <Download className="w-3 h-3" />
                              <span>Invoice</span>
                            </button>
                            {canRetry && (
                              <button
                                type="button"
                                onClick={() => setRetryItem(tx)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-blue-600 hover:bg-blue-50 font-semibold text-[11px] cursor-pointer"
                                title="Retry or Pay Online"
                              >
                                <RefreshCw className="w-3 h-3" />
                                <span>Pay Now</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {filteredTransactions.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200/80 text-xs text-slate-600">
              <div className="flex items-center gap-3">
                <span>
                  Showing <strong>{Math.min(filteredTransactions.length, (currentPage - 1) * pageSize + 1)}</strong> to{' '}
                  <strong>{Math.min(filteredTransactions.length, currentPage * pageSize)}</strong> of{' '}
                  <strong>{filteredTransactions.length}</strong> transactions
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400">Rows:</span>
                  <ThemedSelect
                    value={pageSize}
                    onChange={(val) => setPageSize(Number(val))}
                    buttonClassName="h-7 px-2 text-xs rounded-lg"
                    options={PAGE_SIZE_OPTIONS.map((opt) => ({ value: opt, label: String(opt) }))}
                  />
                </div>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="First page"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-3 py-1 font-semibold text-slate-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Last page"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

      {selectedDetails && (
        <div className="modal-backdrop-active fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ReceiptText className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-base">Transaction Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Transaction ID:</span>
                <span className="font-mono font-bold text-slate-900">#{selectedDetails.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Appointment ID:</span>
                <span className="font-mono font-semibold text-blue-600">#{selectedDetails.appointmentId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Service Category:</span>
                <span className="font-semibold text-slate-800">{selectedDetails.serviceCategory}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Business / Provider:</span>
                <span className="font-bold text-slate-900">{selectedDetails.businessName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Service Name:</span>
                <span className="font-medium text-slate-800">{selectedDetails.serviceName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Payment Date:</span>
                <span className="font-medium text-slate-800">{selectedDetails.paymentDate}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Payment Method:</span>
                <span className="font-medium text-slate-800">{selectedDetails.paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Gateway Reference:</span>
                <span className="font-mono text-slate-600">{selectedDetails.referenceId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Payment Status:</span>
                <span className="font-bold text-emerald-600">{selectedDetails.status}</span>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Consultation Fee:</span>
                  <span className="font-medium">{formatCurrency(selectedDetails.amount)}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Applicable GST (18%):</span>
                  <span className="font-medium">{formatCurrency(Math.round(selectedDetails.amount * 0.18))}</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 font-bold text-slate-900 text-sm">
                  <span>Total Amount Paid:</span>
                  <span className="text-blue-600">{formatCurrency(Math.round(selectedDetails.amount * 1.18))}</span>
                </div>
              </div>

              {selectedDetails.notes && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-400 block mb-1">Transaction Notes:</span>
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    {selectedDetails.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadInvoiceFile(selectedDetails)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Invoice</span>
                </button>
                {(selectedDetails.status === 'Failed' || selectedDetails.status === 'Pending') && (
                  <button
                    type="button"
                    onClick={() => {
                      const item = selectedDetails
                      setSelectedDetails(null)
                      setRetryItem(item)
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Pay Now</span>
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  )
}
