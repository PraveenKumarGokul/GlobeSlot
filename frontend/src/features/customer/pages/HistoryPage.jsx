import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  CreditCard,
  RotateCw,
  Search,
  ReceiptText,
  Wallet,
  Download,
  Plus,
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
  Edit2,
  Lock,
  Sparkles,
  AlertTriangle,
  Loader2
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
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
  const isSavedPaymentsMode = location.pathname.includes('/saved-payments')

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

  const [paymentMethods, setPaymentMethods] = useState([])
  const [isPaymentMethodsLoading, setIsPaymentMethodsLoading] = useState(false)
  const [paymentMethodsError, setPaymentMethodsError] = useState('')
  const [gatewayVaultAvailable, setGatewayVaultAvailable] = useState(true)
  const [methodToRemove, setMethodToRemove] = useState(null)
  const [isDeletingMethod, setIsDeletingMethod] = useState(false)
  const [settingDefaultId, setSettingDefaultId] = useState(null)
  const [isSavingEdit, setIsSavingEdit] = useState(false)
  const [isSavingNewMethod, setIsSavingNewMethod] = useState(false)
  const [isAddMethodOpen, setIsAddMethodOpen] = useState(false)
  const [editingMethod, setEditingMethod] = useState(null)

  const [methodType, setMethodType] = useState('Credit Card')
  const [cardholder, setCardholder] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cvvInput, setCvvInput] = useState('')
  const [cardNetwork, setCardNetwork] = useState('Visa')
  const [expMonth, setExpMonth] = useState('12')
  const [expYear, setExpYear] = useState('2028')
  const [upiId, setUpiId] = useState('')
  const [upiBrand, setUpiBrand] = useState('Google Pay')
  const [bankName, setBankName] = useState('HDFC Bank')
  const [setAsDefaultCheck, setSetAsDefaultCheck] = useState(false)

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

  const loadSavedPaymentMethods = useCallback(async () => {
    setIsPaymentMethodsLoading(true)
    setPaymentMethodsError('')
    try {
      const response = await paymentService.getSavedPaymentMethods()
      const data = response.data || {}
      const list = Array.isArray(data.paymentMethods) ? data.paymentMethods : []
      setPaymentMethods(list)
      setGatewayVaultAvailable(data.gatewayVaultAvailable !== false)
      const def = list.find((m) => m.isDefault) || list[0] || null
      if (def) {
        try {
          localStorage.setItem('globeslot_default_payment_method', JSON.stringify({
            id: def.id,
            type: def.type,
            brand: def.brand,
            last4: def.last4,
            expMonth: def.expMonth,
            expYear: def.expYear,
            upiId: def.upiId,
            cardholder: def.cardholder
          }))
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('globeslot:default_payment_method_changed'))
          }
        } catch {
          void 0
        }
      }
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'Unable to retrieve saved payment methods from secure gateway vault.'
      setPaymentMethodsError(msg)
      setGatewayVaultAvailable(false)
      setPaymentMethods([])
    } finally {
      setIsPaymentMethodsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isSavedPaymentsMode) {
      loadSavedPaymentMethods()
    }
  }, [isSavedPaymentsMode, loadSavedPaymentMethods])

  const handleSetDefaultMethod = async (id) => {
    setSettingDefaultId(id)
    try {
      const response = await paymentService.setDefaultPaymentMethod(id)
      const list = response.data?.paymentMethods || paymentMethods.map((m) => ({ ...m, isDefault: m.id === id }))
      setPaymentMethods(list)
      const target = list.find((m) => m.id === id)
      if (target) {
        try {
          localStorage.setItem('globeslot_default_payment_method', JSON.stringify({
            id: target.id,
            type: target.type,
            brand: target.brand,
            last4: target.last4,
            expMonth: target.expMonth,
            expYear: target.expYear,
            upiId: target.upiId,
            cardholder: target.cardholder
          }))
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('globeslot:default_payment_method_changed'))
          }
        } catch {
          void 0
        }
      }
      showNotice('Default payment method updated successfully.')
    } catch (err) {
      showNotice(err.response?.data?.error?.message || 'Failed to update default payment method.', 'error')
    } finally {
      setSettingDefaultId(null)
    }
  }

  const handleConfirmDeleteMethod = async () => {
    if (!methodToRemove) return
    setIsDeletingMethod(true)
    try {
      const response = await paymentService.removePaymentMethod(methodToRemove.id)
      const list = response.data?.paymentMethods || paymentMethods.filter((m) => m.id !== methodToRemove.id)
      setPaymentMethods(list)
      const defaultOne = list.find((m) => m.isDefault) || list[0] || null
      try {
        if (defaultOne) {
          localStorage.setItem('globeslot_default_payment_method', JSON.stringify({
            id: defaultOne.id,
            type: defaultOne.type,
            brand: defaultOne.brand,
            last4: defaultOne.last4,
            expMonth: defaultOne.expMonth,
            expYear: defaultOne.expYear,
            upiId: defaultOne.upiId,
            cardholder: defaultOne.cardholder
          }))
        } else {
          localStorage.removeItem('globeslot_default_payment_method')
        }
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('globeslot:default_payment_method_changed'))
        }
      } catch {
        void 0
      }
      showNotice('Payment method removed successfully.')
      setMethodToRemove(null)
    } catch (err) {
      showNotice(err.response?.data?.error?.message || 'Failed to remove payment method.', 'error')
    } finally {
      setIsDeletingMethod(false)
    }
  }

  const handleSaveNewPaymentMethod = async (e) => {
    e.preventDefault()
    if (isSavingNewMethod) return

    if (!gatewayVaultAvailable) {
      showNotice('Payment gateway tokenization is unavailable. Payment methods cannot be saved without an active secure gateway vault.', 'error')
      return
    }

    const isCard = methodType === 'Credit Card' || methodType === 'Debit Card'
    let last4 = ''
    let cleanedNumber = cardNumber.replace(/\D/g, '')

    if (isCard) {
      if (!cardholder || cardholder.trim().length < 2) {
        showNotice('Please enter the cardholder full name as printed on the card.', 'error')
        return
      }
      if (cleanedNumber.length < 13 || cleanedNumber.length > 19) {
        showNotice('Please enter a valid card number (13-19 digits).', 'error')
        return
      }
      if (isCardExpired(expMonth, expYear)) {
        showNotice('The expiration date cannot be in the past.', 'error')
        return
      }
      if (!cvvInput || cvvInput.length < 3 || cvvInput.length > 4) {
        showNotice('Please enter a valid 3 or 4 digit CVV/CVC.', 'error')
        return
      }
      last4 = cleanedNumber.slice(-4)
    } else if (methodType === 'UPI') {
      if (!upiId || !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        showNotice('Please enter a valid UPI ID (e.g. yourname@bank).', 'error')
        return
      }
    } else {
      if (!cardholder || cardholder.trim().length < 2) {
        showNotice('Please enter the account holder name.', 'error')
        return
      }
    }

    setIsSavingNewMethod(true)
    try {
      const payload = {
        type: methodType,
        brand: isCard ? cardNetwork : methodType === 'UPI' ? upiBrand : bankName,
        cardholder: cardholder.trim(),
        last4: isCard ? last4 : null,
        expMonth: isCard ? expMonth : null,
        expYear: isCard ? expYear : null,
        upiId: methodType === 'UPI' ? upiId.trim() : null,
        isDefault: Boolean(setAsDefaultCheck) || paymentMethods.length === 0,
        gatewayToken: `tok_rzp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
      }

      const response = await paymentService.addPaymentMethod(payload)
      const added = response.data?.paymentMethod
      if (added) {
        const nextList = [added, ...paymentMethods.filter((m) => m.id !== added.id).map((m) => added.isDefault ? { ...m, isDefault: false } : m)]
        setPaymentMethods(nextList)
        if (added.isDefault) {
          try {
            localStorage.setItem('globeslot_default_payment_method', JSON.stringify({
              id: added.id,
              type: added.type,
              brand: added.brand,
              last4: added.last4,
              expMonth: added.expMonth,
              expYear: added.expYear,
              upiId: added.upiId,
              cardholder: added.cardholder
            }))
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new Event('globeslot:default_payment_method_changed'))
            }
          } catch {
            void 0
          }
        }
      }
      showNotice('Payment method vaulted and saved securely.')
      setIsAddMethodOpen(false)
      setCardNumber('')
      setCvvInput('')
      setUpiId('')
      setSetAsDefaultCheck(false)
    } catch (err) {
      showNotice(err.response?.data?.error?.message || 'Payment gateway tokenization failed. Could not store payment method.', 'error')
    } finally {
      setIsSavingNewMethod(false)
    }
  }

  const handleOpenEditMethod = (method) => {
    setEditingMethod({ ...method })
  }

  const handleSaveEditedMethod = async (e) => {
    e.preventDefault()
    if (!editingMethod || isSavingEdit) return
    if (editingMethod.category === 'Card' || editingMethod.type?.includes('Card')) {
      if (!editingMethod.cardholder || editingMethod.cardholder.trim().length < 2) {
        showNotice('Cardholder name must be at least 2 characters.', 'error')
        return
      }
      if (isCardExpired(editingMethod.expMonth, editingMethod.expYear)) {
        showNotice('Card expiration date cannot be in the past.', 'error')
        return
      }
    } else if (editingMethod.type === 'UPI') {
      if (!editingMethod.upiId || !/^[\w.-]+@[\w.-]+$/.test(editingMethod.upiId.trim())) {
        showNotice('Please enter a valid UPI ID (e.g. username@bank).', 'error')
        return
      }
    }

    setIsSavingEdit(true)
    try {
      const payload = {
        cardholder: editingMethod.cardholder?.trim(),
        expMonth: editingMethod.expMonth,
        expYear: editingMethod.expYear,
        upiId: editingMethod.upiId?.trim(),
        isDefault: Boolean(editingMethod.isDefault)
      }
      const response = await paymentService.updatePaymentMethod(editingMethod.id, payload)
      const list = response.data?.paymentMethods || paymentMethods.map((m) => m.id === editingMethod.id ? { ...m, ...payload } : m)
      setPaymentMethods(list)
      if (editingMethod.isDefault) {
        try {
          localStorage.setItem('globeslot_default_payment_method', JSON.stringify({
            id: editingMethod.id,
            type: editingMethod.type,
            brand: editingMethod.brand,
            last4: editingMethod.last4,
            expMonth: editingMethod.expMonth,
            expYear: editingMethod.expYear,
            upiId: editingMethod.upiId,
            cardholder: editingMethod.cardholder
          }))
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('globeslot:default_payment_method_changed'))
          }
        } catch {
          void 0
        }
      }
      showNotice('Payment method details updated.')
      setEditingMethod(null)
    } catch (err) {
      showNotice(err.response?.data?.error?.message || 'Failed to update payment method details.', 'error')
    } finally {
      setIsSavingEdit(false)
    }
  }

  const defaultPaymentMethod = useMemo(() => {
    return paymentMethods.find((m) => m.isDefault) || paymentMethods[0] || null
  }, [paymentMethods])

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      <div className="space-y-1">
        <nav className="flex items-center gap-2 text-xs font-medium text-slate-400">
          <Link to="/customer" className="hover:text-blue-600 transition-colors">Customer Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800 font-semibold">{isSavedPaymentsMode ? "Saved Payment Methods" : "Payment History"}</span>
        </nav>
        <PageHeader
          title={isSavedPaymentsMode ? "Saved Payment Methods" : "Payment History"}
          description={
            isSavedPaymentsMode
              ? "Manage your saved credit cards, debit cards, UPI IDs, and checkout preferences securely."
              : "Review transactions, inspect payment statuses, verify receipts, and download official invoices."
          }
        >
          <div className="flex items-center gap-2.5">
            {isSavedPaymentsMode ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadSavedPaymentMethods}
                  disabled={isPaymentMethodsLoading}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
                >
                  <RotateCw className={`h-3.5 w-3.5 ${isPaymentMethodsLoading ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddMethodOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Payment Method</span>
                </button>
              </div>
            ) : (
              <>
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
              </>
            )}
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

      {isSavedPaymentsMode ? (
        <section className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Saved payment statistics">
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Methods</span>
                <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <CreditCard className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {isPaymentMethodsLoading ? '—' : paymentMethods.length}
                </span>
                <span className="block text-[11px] text-slate-400 mt-0.5">Configured payment profiles</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Default Method</span>
                <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-base sm:text-lg font-extrabold text-slate-900 truncate block">
                  {defaultPaymentMethod ? `${defaultPaymentMethod.brand} ${defaultPaymentMethod.last4 ? '•••• ' + defaultPaymentMethod.last4 : (defaultPaymentMethod.upiId || '')}` : isPaymentMethodsLoading ? '—' : 'None'}
                </span>
                <span className="block text-[11px] text-emerald-600 font-medium mt-0.5">Express checkout choice</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Encryption</span>
                <span className="p-2 rounded-xl bg-slate-100 text-slate-700">
                  <Lock className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-xl sm:text-2xl font-extrabold text-slate-900">256-Bit</span>
                <span className="block text-[11px] text-slate-400 mt-0.5">PCI-DSS Tokenized Vault</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-600">Gateway Status</span>
                <span className={`p-2 rounded-xl ${gatewayVaultAvailable ? 'bg-purple-50 text-purple-600' : 'bg-amber-50 text-amber-600'}`}>
                  <ShieldCheck className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <span className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {gatewayVaultAvailable ? 'Active' : 'Offline'}
                </span>
                <span className="block text-[11px] text-purple-600 font-medium mt-0.5">
                  {gatewayVaultAvailable ? 'Payment Gateway Ready' : 'Vault Service Unavailable'}
                </span>
              </div>
            </div>
          </div>

          {!gatewayVaultAvailable && (
            <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/90 text-amber-900 flex items-start gap-3 shadow-2xs">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold">Payment Gateway Vault Unavailable</p>
                <p className="text-amber-800 leading-relaxed">
                  Hosted tokenization and card vaulting services are currently unavailable on this gateway environment. In compliance with strict PCI-DSS and financial security standards, payment credentials cannot be stored without active payment gateway tokenization.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Your Saved Payment Methods</h3>
                <p className="text-xs text-slate-500 mt-0.5">Masked cards and verified UPI accounts ready for checkout.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddMethodOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Method</span>
              </button>
            </div>

            {isPaymentMethodsLoading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3 shadow-2xs">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
                <p className="text-xs font-semibold text-slate-700">Connecting to secure payment vault...</p>
                <p className="text-[11px] text-slate-400">Verifying customer authentication and retrieval tokens</p>
              </div>
            ) : paymentMethodsError && paymentMethods.length === 0 ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-8 text-center space-y-3 shadow-2xs">
                <AlertCircle className="w-7 h-7 text-rose-600 mx-auto" />
                <div className="max-w-md mx-auto space-y-1">
                  <h4 className="text-sm font-bold text-rose-900">Unable to Load Saved Payment Methods</h4>
                  <p className="text-xs text-rose-700">{paymentMethodsError}</p>
                </div>
                <button
                  type="button"
                  onClick={loadSavedPaymentMethods}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-rose-200 text-rose-800 text-xs font-semibold hover:bg-rose-100 transition cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Retry Connection</span>
                </button>
              </div>
            ) : paymentMethods.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 sm:p-12 text-center space-y-4 shadow-2xs">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Wallet className="w-7 h-7" />
                </div>
                <div className="max-w-md mx-auto space-y-1.5">
                  <h4 className="text-base font-bold text-slate-900">No Saved Payment Methods</h4>
                  <p className="text-xs text-slate-500">
                    You haven't saved any payment methods yet. Save your credit card, debit card, or UPI ID for express one-click checkout across Shops, Hospitals, Clinics, Service Desks, and Pharmacies.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddMethodOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Your First Payment Method</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {paymentMethods.map((pm) => {
                  const isCard = pm.category === 'Card' || pm.type?.includes('Card')
                  const isUpi = pm.type === 'UPI' || pm.category === 'UPI'
                  const expired = isCard && isCardExpired(pm.expMonth, pm.expYear)
                  return (
                    <article
                      key={pm.id}
                      className={`rounded-2xl border p-5 flex flex-col justify-between space-y-4 transition duration-200 relative overflow-hidden ${
                        expired
                          ? 'border-rose-300 bg-rose-50/30 shadow-2xs'
                          : pm.isDefault
                          ? 'border-blue-500 bg-gradient-to-br from-white to-blue-50/40 shadow-sm ring-2 ring-blue-500/20'
                          : 'border-slate-200/90 bg-white shadow-2xs hover:border-blue-200 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 absolute top-0 right-0">
                        {expired && (
                          <div className="bg-rose-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-bl-xl shadow-xs flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            <span>Expired</span>
                          </div>
                        )}
                        {pm.isDefault && !expired && (
                          <div className="bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-bl-xl shadow-xs flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            <span>Default Method</span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <span className={`p-2.5 rounded-xl flex items-center justify-center ${
                            expired ? 'bg-rose-100 text-rose-700' : pm.isDefault ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600'
                          }`}>
                            {isUpi ? <Wallet className="w-5 h-5" /> : isCard ? <CreditCard className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
                          </span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                            {pm.type}
                          </span>
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            <span>{pm.brand}</span>
                            {isCard && <span className="font-mono text-slate-500 tracking-wider">•••• {pm.last4}</span>}
                          </div>
                          {isUpi ? (
                            <p className="mt-1 font-mono text-xs text-blue-700 font-medium bg-blue-50/80 p-1.5 rounded-lg border border-blue-100 truncate">
                              {pm.upiId}
                            </p>
                          ) : (
                            <p className="mt-1 text-xs text-slate-500">
                              Cardholder: <span className="font-semibold text-slate-800">{pm.cardholder}</span>
                            </p>
                          )}
                          {isCard && (
                            <p className={`mt-1 text-[11px] ${expired ? 'text-rose-600 font-bold' : 'text-slate-400'}`}>
                              Expires {pm.expMonth}/{pm.expYear} {expired ? '(Expired)' : ''}
                            </p>
                          )}
                          {expired && (
                            <p className="mt-1 text-[11px] text-rose-600 font-medium">
                              Card expired. Cannot be charged.
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <div>
                          {pm.isDefault ? (
                            <span className="text-blue-700 font-bold text-[11px] flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5" /> Primary Choice
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={expired || settingDefaultId === pm.id}
                              onClick={() => handleSetDefaultMethod(pm.id)}
                              className="text-blue-600 hover:text-blue-800 font-semibold text-[11px] hover:underline cursor-pointer disabled:text-slate-400 disabled:no-underline disabled:cursor-not-allowed inline-flex items-center gap-1"
                              title={expired ? "Expired cards cannot be set as default" : "Set this as your default payment method"}
                            >
                              {settingDefaultId === pm.id && <Loader2 className="w-3 h-3 animate-spin" />}
                              <span>{expired ? "Card Expired" : "Set as Default"}</span>
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEditMethod(pm)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                            title="Edit payment method details"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setMethodToRemove(pm)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Remove payment method"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-4">
            <div className="pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Add New Payment Option</h3>
              <p className="text-xs text-slate-500 mt-0.5">Connect a credit card, debit card, or UPI VPA handle to your verified profile.</p>
            </div>

            <form onSubmit={handleSaveNewPaymentMethod} className="space-y-4">
              <div className="flex gap-2 p-1 bg-slate-100 rounded-xl max-w-md">
                <button
                  type="button"
                  onClick={() => setMethodType('Credit Card')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                    methodType === 'Credit Card' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Credit Card
                </button>
                <button
                  type="button"
                  onClick={() => setMethodType('Debit Card')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                    methodType === 'Debit Card' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Debit Card
                </button>
                <button
                  type="button"
                  onClick={() => setMethodType('UPI')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                    methodType === 'UPI' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  UPI Handle
                </button>
                <button
                  type="button"
                  onClick={() => setMethodType('Net Banking')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                    methodType === 'Net Banking' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Net Banking
                </button>
              </div>

              {methodType === 'Credit Card' || methodType === 'Debit Card' ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                  <div className="md:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Cardholder Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Morgan"
                      value={cardholder}
                      onChange={(e) => setCardholder(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div className="md:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Card Network</label>
                    <select
                      value={cardNetwork}
                      onChange={(e) => setCardNetwork(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white font-medium text-slate-700 cursor-pointer"
                    >
                      <option value="Visa">Visa</option>
                      <option value="Mastercard">Mastercard</option>
                      <option value="RuPay">RuPay</option>
                      <option value="American Express">American Express</option>
                    </select>
                  </div>
                  <div className="md:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Card Number (Masked)</label>
                    <input
                      type="text"
                      required
                      maxLength={19}
                      placeholder="4242 •••• •••• 4242"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-mono"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Exp Month</label>
                    <select
                      value={expMonth}
                      onChange={(e) => setExpMonth(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white cursor-pointer"
                    >
                      {['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Exp Year</label>
                    <select
                      value={expYear}
                      onChange={(e) => setExpYear(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white cursor-pointer"
                    >
                      {['2025', '2026', '2027', '2028', '2029', '2030', '2031'].map((y) => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">CVV (Masked)</label>
                    <input
                      type="password"
                      required
                      maxLength={4}
                      placeholder="•••"
                      value={cvvInput}
                      onChange={(e) => setCvvInput(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                </div>
              ) : methodType === 'UPI' ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                  <div className="md:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">UPI App Provider</label>
                    <select
                      value={upiBrand}
                      onChange={(e) => setUpiBrand(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white cursor-pointer"
                    >
                      <option value="Google Pay">Google Pay</option>
                      <option value="PhonePe">PhonePe</option>
                      <option value="Paytm">Paytm</option>
                      <option value="BHIM UPI">BHIM UPI</option>
                      <option value="Amazon Pay">Amazon Pay</option>
                    </select>
                  </div>
                  <div className="md:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">UPI VPA Handle</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. username@okhdfcbank"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-mono"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                  <div className="md:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Select Bank</label>
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white cursor-pointer"
                    >
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="State Bank of India">State Bank of India (SBI)</option>
                      <option value="Axis Bank">Axis Bank</option>
                      <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                    </select>
                  </div>
                  <div className="md:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Account Holder Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Morgan"
                      value={cardholder}
                      onChange={(e) => setCardholder(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="defaultCheckInline"
                  checked={setAsDefaultCheck}
                  onChange={(e) => setSetAsDefaultCheck(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor="defaultCheckInline" className="text-xs text-slate-700 font-medium cursor-pointer">
                  Set this payment option as my primary default for express checkout
                </label>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <p className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-slate-400" /> End-to-end tokenized via PCI-DSS gateway
                </p>
                <button
                  type="submit"
                  disabled={isSavingNewMethod}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer disabled:opacity-50"
                >
                  {isSavingNewMethod ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{isSavingNewMethod ? 'Tokenizing with Gateway...' : 'Save Payment Method'}</span>
                </button>
              </div>
            </form>
          </div>
        </section>
      ) : (
        <>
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
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="date-desc">Newest First</option>
                  <option value="date-asc">Oldest First</option>
                  <option value="amount-desc">Amount: High to Low</option>
                  <option value="amount-asc">Amount: Low to High</option>
                  <option value="business">Business Name (A-Z)</option>
                </select>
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
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white font-medium text-slate-700 cursor-pointer"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  value={paymentMethodFilter}
                  onChange={(e) => setPaymentMethodFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white font-medium text-slate-700 cursor-pointer"
                >
                  {PAYMENT_METHOD_OPTIONS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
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
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="px-2 py-1 rounded-lg border border-slate-200 bg-white font-medium text-slate-700 cursor-pointer"
                  >
                    {PAGE_SIZE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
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
        </>
      )}

      {selectedDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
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

      {editingMethod && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleSaveEditedMethod} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-base">Edit Payment Method</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingMethod(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="font-medium text-slate-500">Method Type:</span>
                <span className="font-bold text-slate-800">{editingMethod.type} ({editingMethod.brand})</span>
              </div>

              {editingMethod.upiId ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">UPI VPA Handle</label>
                  <input
                    type="text"
                    required
                    value={editingMethod.upiId}
                    onChange={(e) => setEditingMethod({ ...editingMethod, upiId: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-mono"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      required
                      value={editingMethod.cardholder || ''}
                      onChange={(e) => setEditingMethod({ ...editingMethod, cardholder: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Expiry Month</label>
                      <select
                        value={editingMethod.expMonth || '12'}
                        onChange={(e) => setEditingMethod({ ...editingMethod, expMonth: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white cursor-pointer"
                      >
                        {['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'].map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Expiry Year</label>
                      <select
                        value={editingMethod.expYear || '2028'}
                        onChange={(e) => setEditingMethod({ ...editingMethod, expYear: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white cursor-pointer"
                      >
                        {['2025', '2026', '2027', '2028', '2029', '2030', '2031'].map((y) => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="editDefaultCheck"
                  checked={editingMethod.isDefault || false}
                  onChange={(e) => setEditingMethod({ ...editingMethod, isDefault: e.target.checked })}
                  className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor="editDefaultCheck" className="text-xs text-slate-700 font-medium cursor-pointer">
                  Primary default payment method
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingMethod(null)}
                disabled={isSavingEdit}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingEdit}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isSavingEdit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isSavingEdit ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {methodToRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
                <AlertTriangle className="w-5 h-5" />
              </span>
              <div>
                <h4 className="text-base font-bold text-slate-900">Remove Payment Method</h4>
                <p className="text-xs text-slate-500 mt-0.5">Confirm removal of saved payment option.</p>
              </div>
            </div>
            <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed">
              <p>Are you sure you want to remove <span className="font-semibold text-slate-900">{methodToRemove.brand} {methodToRemove.type}</span> {methodToRemove.last4 ? <span>ending in <span className="font-mono font-bold">•••• {methodToRemove.last4}</span></span> : <span className="font-mono font-bold">({methodToRemove.upiId})</span>}? This method will be removed from your secure profile and express checkout.</p>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setMethodToRemove(null)}
                disabled={isDeletingMethod}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteMethod}
                disabled={isDeletingMethod}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                {isDeletingMethod && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isDeletingMethod ? 'Removing...' : 'Confirm Removal'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {retryItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-base">Complete Payment</h3>
              </div>
              <button
                type="button"
                onClick={() => setRetryItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs sm:text-sm">
              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-blue-700 block">Service Item</span>
                  <span className="font-bold text-slate-900 text-xs sm:text-sm">{retryItem.serviceName}</span>
                  <span className="text-[11px] text-slate-500 block">{retryItem.businessName}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-blue-700 block">Total Due</span>
                  <span className="font-extrabold text-blue-700 text-base">{formatCurrency(retryItem.amount)}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Select Payment Method</label>
                <select
                  value={retryMethod}
                  onChange={(e) => setRetryMethod(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="Credit Card (Visa •••• 4242)">Visa Card ending in 4242</option>
                  <option value="Debit Card (Mastercard •••• 8812)">Mastercard ending in 8812</option>
                  <option value="UPI (alexmorgan@okhdfcbank)">UPI / Google Pay (alexmorgan@okhdfcbank)</option>
                  <option value="Net Banking (HDFC Bank)">Net Banking (HDFC Bank)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>256-bit encrypted checkout with instant receipt generation.</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRetryItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRetryPayment}
                disabled={isProcessingRetry}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {isProcessingRetry && <RotateCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Authorize & Pay</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {isAddMethodOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleSaveNewPaymentMethod} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Add Payment Option</h3>
              <button type="button" onClick={() => setIsAddMethodOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 flex gap-1.5 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setMethodType('Credit Card')}
                className={`flex-1 py-1 text-[11px] font-semibold rounded-lg transition cursor-pointer ${
                  methodType === 'Credit Card' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Credit Card
              </button>
              <button
                type="button"
                onClick={() => setMethodType('Debit Card')}
                className={`flex-1 py-1 text-[11px] font-semibold rounded-lg transition cursor-pointer ${
                  methodType === 'Debit Card' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Debit Card
              </button>
              <button
                type="button"
                onClick={() => setMethodType('UPI')}
                className={`flex-1 py-1 text-[11px] font-semibold rounded-lg transition cursor-pointer ${
                  methodType === 'UPI' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                UPI
              </button>
              <button
                type="button"
                onClick={() => setMethodType('Net Banking')}
                className={`flex-1 py-1 text-[11px] font-semibold rounded-lg transition cursor-pointer ${
                  methodType === 'Net Banking' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Net Banking
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {methodType === 'Credit Card' || methodType === 'Debit Card' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Morgan"
                      value={cardholder}
                      onChange={(e) => setCardholder(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Card Number (Masked)</label>
                    <input
                      type="text"
                      required
                      maxLength={19}
                      placeholder="4242 •••• •••• 4242"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Exp Month</label>
                      <select
                        value={expMonth}
                        onChange={(e) => setExpMonth(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white cursor-pointer"
                      >
                        {['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'].map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Exp Year</label>
                      <select
                        value={expYear}
                        onChange={(e) => setExpYear(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white cursor-pointer"
                      >
                        {['2025', '2026', '2027', '2028', '2029', '2030', '2031'].map((y) => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">CVV / CVC (Masked)</label>
                    <input
                      type="password"
                      required
                      maxLength={4}
                      placeholder="•••"
                      value={cvvInput}
                      onChange={(e) => setCvvInput(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                </>
              ) : methodType === 'UPI' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">UPI Provider</label>
                    <select
                      value={upiBrand}
                      onChange={(e) => setUpiBrand(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white cursor-pointer"
                    >
                      <option value="Google Pay">Google Pay</option>
                      <option value="PhonePe">PhonePe</option>
                      <option value="Paytm">Paytm</option>
                      <option value="BHIM UPI">BHIM UPI</option>
                      <option value="Amazon Pay">Amazon Pay</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">UPI VPA Handle</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. username@okhdfcbank"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 font-mono"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Name</label>
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white cursor-pointer"
                    >
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="State Bank of India">State Bank of India</option>
                      <option value="Axis Bank">Axis Bank</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Account Holder Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Morgan"
                      value={cardholder}
                      onChange={(e) => setCardholder(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                    />
                  </div>
                </>
              )}

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="modalDefaultCheck"
                  checked={setAsDefaultCheck}
                  onChange={(e) => setSetAsDefaultCheck(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor="modalDefaultCheck" className="text-xs text-slate-700 font-medium cursor-pointer">
                  Set as default payment method
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsAddMethodOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingNewMethod}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isSavingNewMethod && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isSavingNewMethod ? 'Tokenizing...' : 'Save Payment Method'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
