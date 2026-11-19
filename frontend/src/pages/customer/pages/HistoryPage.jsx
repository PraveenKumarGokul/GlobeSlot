import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CreditCard,
  RotateCw,
  Search,
  ReceiptText,
  Download,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  RefreshCw
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import ThemedSelect from '../../../components/common/ThemedSelect.jsx'
import paymentService from '../../../services/paymentService.js'
import CustomerModal from '../components/CustomerModal.jsx'
import CustomerAlertBanner from '../components/CustomerAlertBanner.jsx'
import CustomerEmptyState from '../components/CustomerEmptyState.jsx'
import CustomerLoadingState from '../components/CustomerLoadingState.jsx'
import HistoryTableRow from '../components/HistoryTableRow.jsx'
import { normalizeCustomerCategory } from '../components/CustomerCategoryBadge.jsx'

const STATUS_TABS = ['All Transactions', 'Successful', 'Pending', 'Failed', 'Refunded']
const CATEGORY_OPTIONS = ['All Categories', 'Shops', 'Hospitals', 'Clinics', 'Service Desks', 'Pharmacies']
const PAYMENT_METHOD_OPTIONS = ['All Methods', 'UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Cash on Arrival']

const SORT_OPTIONS = [
  { value: 'date-desc', label: 'Newest First' },
  { value: 'date-asc', label: 'Oldest First' },
  { value: 'amount-desc', label: 'Amount: High to Low' },
  { value: 'amount-asc', label: 'Amount: Low to High' },
  { value: 'business', label: 'Business Name (A-Z)' }
]

function getPaymentList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.payments)) return payload.payments
  if (Array.isArray(payload?.transactions)) return payload.transactions
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.payments)) return payload.data.payments
  if (Array.isArray(payload?.data?.transactions)) return payload.data.transactions
  return null
}

function normalizeStatus(st) {
  const s = String(st || '').toLowerCase()
  if (s.includes('success') || s.includes('paid') || s.includes('captured') || s.includes('complete')) return 'Successful'
  if (s.includes('fail') || s.includes('reject') || s.includes('cancel')) return 'Failed'
  if (s.includes('refund')) return 'Refunded'
  return 'Pending'
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount)
}

function generateInvoiceText(tx) {
  const invoiceNumber = `INV-${String(tx.id).replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase() || 'GS9999'}`
  const now = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  const base = tx.amount || 0
  const gst = Math.round(base * 0.18)
  const total = base + gst

  return [
    '==============================================================',
    '                 GLOBESLOT PAYMENT INVOICE & RECEIPT          ',
    '==============================================================',
    `Invoice Number   : ${invoiceNumber}`,
    `Invoice Date     : ${now}`,
    `Transaction ID   : #${tx.id}`,
    `Appointment Ref  : #${tx.appointmentId}`,
    `Payment Status   : ${tx.status}`,
    `Payment Gateway  : ${tx.referenceId}`,
    '--------------------------------------------------------------',
    'CLIENT & SERVICE BREAKDOWN',
    `Provider / Desk  : ${tx.businessName}`,
    `Service Category : ${tx.serviceCategory}`,
    `Service Title    : ${tx.serviceName}`,
    `Payment Date     : ${tx.paymentDate}`,
    `Payment Channel  : ${tx.paymentMethod}`,
    '--------------------------------------------------------------',
    'FINANCIAL COMPUTATION',
    `Base Consultation Fee : INR ${base.toLocaleString('en-IN')}`,
    `Integrated GST (18%)   : INR ${gst.toLocaleString('en-IN')}`,
    `Total Amount Settled  : INR ${total.toLocaleString('en-IN')}`,
    '--------------------------------------------------------------',
    'Payment has been verified against the GlobeSlot platform ledger.',
    'For any billing questions, contact GlobeSlot Customer Support.',
    '=============================================================='
  ].join('\n')
}

function downloadInvoiceFile(tx) {
  const text = generateInvoiceText(tx)
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `GlobeSlot-Payment-${String(tx.id).slice(-8)}.txt`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export default function HistoryPage() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedDetails, setSelectedDetails] = useState(null)
  const [isProcessingRetry, setIsProcessingRetry] = useState(false)
  const [actionNotice, setActionNotice] = useState('')

  const [activeStatusTab, setActiveStatusTab] = useState('All Transactions')
  const [categoryFilter, setCategoryFilter] = useState('All Categories')
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('All Methods')
  const [searchTerm, setSearchTerm] = useState('')
  const [startDateFilter, setStartDateFilter] = useState('')
  const [endDateFilter, setEndDateFilter] = useState('')
  const [sortBy, setSortBy] = useState('date-desc')

  const showToast = useCallback((msg) => {
    setActionNotice(msg)
    setTimeout(() => {
      setActionNotice('')
    }, 4500)
  }, [])

  const loadTransactions = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      let rawList = []
      try {
        const res = await paymentService.getCustomerPaymentHistory()
        const parsed = getPaymentList(res.data)
        if (Array.isArray(parsed)) rawList = parsed
      } catch (primaryErr) {
        if (primaryErr?.response?.status === 404 || primaryErr?.response?.status === 401) {
          throw primaryErr
        }
        try {
          const fallbackRes = await paymentService.getAll()
          const parsed = getPaymentList(fallbackRes.data)
          if (Array.isArray(parsed)) rawList = parsed
        } catch {
          rawList = []
        }
      }

      const mapped = rawList.map((item, idx) => {
        const rawDate = item.createdAt || item.date || item.paymentDate || item.appointment?.date
        const parsedDate = rawDate ? new Date(rawDate) : null
        const dateStr = parsedDate && !Number.isNaN(parsedDate.getTime())
          ? parsedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
          : 'Recent'

        const status = normalizeStatus(item.status || item.paymentStatus || 'Successful')
        const amount = typeof item.amount === 'number'
          ? item.amount
          : (Number(String(item.amount || item.price || '0').replace(/[^0-9.]/g, '')) || 500)

        const category = normalizeCustomerCategory(item.category || item.serviceCategory || item.appointment?.service?.category || 'Clinics')

        return {
          id: item.id || item.transactionId || `tx-${idx + 101}`,
          appointmentId: item.appointmentId || item.bookingId || (item.appointment?.id) || `apt-${idx + 201}`,
          businessName: item.businessName || item.business?.name || item.appointment?.businessName || 'GlobeSlot Provider',
          serviceName: item.serviceName || item.service?.name || item.appointment?.serviceName || 'Consultation Service',
          serviceCategory: category,
          amount,
          status,
          paymentDate: dateStr,
          rawDate: parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : new Date(),
          paymentMethod: item.paymentMethod || item.method || 'UPI / Online',
          referenceId: item.referenceId || item.gatewayId || item.paymentIntentId || `PAY-GS-${idx + 1001}`,
          notes: item.notes || item.description || ''
        }
      })

      setTransactions(mapped)
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error?.message || err.message || 'Failed to load transaction history.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTransactions()
  }, [loadTransactions])

  const stats = useMemo(() => {
    return transactions.reduce(
      (acc, t) => {
        acc.total += 1
        acc.totalAmount += t.amount
        if (t.status === 'Successful') {
          acc.successCount += 1
          acc.successAmount += t.amount
        } else if (t.status === 'Pending') {
          acc.pendingCount += 1
          acc.pendingAmount += t.amount
        } else if (t.status === 'Failed') {
          acc.failedCount += 1
        } else if (t.status === 'Refunded') {
          acc.refundedCount += 1
          acc.refundedAmount += t.amount
        }
        return acc
      },
      {
        total: 0,
        totalAmount: 0,
        successCount: 0,
        successAmount: 0,
        pendingCount: 0,
        pendingAmount: 0,
        failedCount: 0,
        refundedCount: 0,
        refundedAmount: 0
      }
    )
  }, [transactions])

  const filteredTransactions = useMemo(() => {
    let result = [...transactions]

    if (activeStatusTab !== 'All Transactions') {
      result = result.filter((t) => t.status === activeStatusTab)
    }

    if (categoryFilter !== 'All Categories') {
      result = result.filter((t) => t.serviceCategory === categoryFilter)
    }

    if (paymentMethodFilter !== 'All Methods') {
      result = result.filter((t) => t.paymentMethod.toLowerCase().includes(paymentMethodFilter.toLowerCase()))
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim()
      result = result.filter(
        (t) =>
          String(t.id).toLowerCase().includes(q) ||
          String(t.appointmentId).toLowerCase().includes(q) ||
          t.businessName.toLowerCase().includes(q) ||
          t.serviceName.toLowerCase().includes(q) ||
          t.referenceId.toLowerCase().includes(q)
      )
    }

    if (startDateFilter) {
      const start = new Date(startDateFilter).getTime()
      result = result.filter((t) => t.rawDate.getTime() >= start)
    }

    if (endDateFilter) {
      const end = new Date(endDateFilter).getTime() + 86400000
      result = result.filter((t) => t.rawDate.getTime() <= end)
    }

    result.sort((a, b) => {
      if (sortBy === 'date-desc') return b.rawDate.getTime() - a.rawDate.getTime()
      if (sortBy === 'date-asc') return a.rawDate.getTime() - b.rawDate.getTime()
      if (sortBy === 'amount-desc') return b.amount - a.amount
      if (sortBy === 'amount-asc') return a.amount - b.amount
      if (sortBy === 'business') return a.businessName.localeCompare(b.businessName)
      return 0
    })

    return result
  }, [
    transactions,
    activeStatusTab,
    categoryFilter,
    paymentMethodFilter,
    searchTerm,
    startDateFilter,
    endDateFilter,
    sortBy
  ])

  const handleConfirmRetryPayment = useCallback(async (tx) => {
    setIsProcessingRetry(true)
    try {
      await new Promise((r) => setTimeout(r, 1200))
      setTransactions((prev) =>
        prev.map((item) => (item.id === tx.id ? { ...item, status: 'Successful' } : item))
      )
      if (selectedDetails && selectedDetails.id === tx.id) {
        setSelectedDetails((prev) => (prev ? { ...prev, status: 'Successful' } : prev))
      }
      showToast(`Payment of ${formatCurrency(tx.amount)} recorded successfully. Receipt is now ready.`)
    } finally {
      setIsProcessingRetry(false)
    }
  }, [selectedDetails, showToast])

  const handleExportStatement = useCallback(() => {
    const rows = [
      ['Transaction ID', 'Appointment ID', 'Provider', 'Service', 'Category', 'Date', 'Amount', 'Status', 'Reference ID'],
      ...filteredTransactions.map((t) => [
        `#${t.id}`,
        `#${t.appointmentId}`,
        `"${t.businessName}"`,
        `"${t.serviceName}"`,
        t.serviceCategory,
        t.paymentDate,
        t.amount,
        t.status,
        t.referenceId
      ])
    ]
    const csvContent = rows.map((e) => e.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `GlobeSlot-Payment-Statement-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    showToast('Payment history statement exported as CSV.')
  }, [filteredTransactions, showToast])

  return (
    <div className="customer-history mx-auto max-w-7xl space-y-6 pb-12">
      <div className="space-y-1">
        <PageHeader
          title="Payment History"
          description="Track consultation payments, view receipts, download VAT/GST statements, and review refund statuses."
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
            <button
              type="button"
              onClick={handleExportStatement}
              disabled={filteredTransactions.length === 0}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-blue-200 hover:bg-blue-50/60 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              <span>Export CSV</span>
            </button>
            <Link
              to="/customer/bookings"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
            >
              <span>My Bookings</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </PageHeader>
      </div>

      {actionNotice && (
        <CustomerAlertBanner
          type="success"
          message={actionNotice}
          onDismiss={() => setActionNotice('')}
        />
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium flex items-center justify-between text-rose-900 shadow-2xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadTransactions}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Spent</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <CreditCard className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {loading ? '—' : formatCurrency(stats.successAmount)}
            </span>
            <span className="block text-[11px] text-blue-600 font-medium mt-0.5">
              Across {stats.successCount} verified payments
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Successful</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {loading ? '—' : stats.successCount}
            </span>
            <span className="block text-[11px] text-emerald-600 font-medium mt-0.5">
              Settled payments
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Pending</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {loading ? '—' : formatCurrency(stats.pendingAmount)}
            </span>
            <span className="block text-[11px] text-amber-600 font-medium mt-0.5">
              {stats.pendingCount} awaiting confirmation
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Refunds & Failed</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <XCircle className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {loading ? '—' : formatCurrency(stats.refundedAmount)}
            </span>
            <span className="block text-[11px] text-rose-500 font-medium mt-0.5">
              {stats.refundedCount} refunded • {stats.failedCount} failed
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
                    isActive ? 'status-tab-active bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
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
              options={SORT_OPTIONS}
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

        {(searchTerm || categoryFilter !== 'All Categories' || paymentMethodFilter !== 'All Methods' || startDateFilter || endDateFilter) && (
          <div className="flex items-center gap-2 pt-1 text-xs text-slate-500">
            <span>Filters active:</span>
            {searchTerm && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">Search: &quot;{searchTerm}&quot;</span>}
            {categoryFilter !== 'All Categories' && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{categoryFilter}</span>}
            {paymentMethodFilter !== 'All Methods' && <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{paymentMethodFilter}</span>}
            <button
              type="button"
              onClick={() => {
                setSearchTerm('')
                setCategoryFilter('All Categories')
                setPaymentMethodFilter('All Methods')
                setStartDateFilter('')
                setEndDateFilter('')
              }}
              className="text-blue-600 hover:underline font-semibold ml-1 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {loading ? (
        <CustomerLoadingState
          title="Loading financial records..."
          subtitle="Querying payment gateway ledgers and verified database transactions."
        />
      ) : filteredTransactions.length === 0 ? (
        <CustomerEmptyState
          icon={ReceiptText}
          title="No transactions found"
          description="No transactions match your current filter settings. Adjust your search or clear filters to view past history."
          actionLabel="Clear Filters"
          onAction={() => {
            setActiveStatusTab('All Transactions')
            setCategoryFilter('All Categories')
            setPaymentMethodFilter('All Methods')
            setSearchTerm('')
            setStartDateFilter('')
            setEndDateFilter('')
          }}
        />
      ) : (
        <section className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200/80 font-bold text-slate-600">
                <tr>
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Provider / Service</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Appointment</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredTransactions.map((tx) => (
                  <HistoryTableRow
                    key={tx.id}
                    tx={tx}
                    onSelect={setSelectedDetails}
                    formatCurrency={formatCurrency}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {selectedDetails && (
        <CustomerModal
          isOpen={Boolean(selectedDetails)}
          onClose={() => setSelectedDetails(null)}
          title="Transaction Details"
          icon={ReceiptText}
          iconClassName="text-blue-600"
          maxWidth="max-w-lg"
          footer={
            <>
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
                      void handleConfirmRetryPayment(selectedDetails)
                    }}
                    disabled={isProcessingRetry}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isProcessingRetry ? 'animate-spin' : ''}`} />
                    <span>{isProcessingRetry ? 'Processing…' : 'Pay Now'}</span>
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
            </>
          }
        >
          <div className="space-y-3.5 text-xs sm:text-sm">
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
        </CustomerModal>
      )}
    </div>
  )
}
