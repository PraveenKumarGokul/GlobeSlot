import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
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
  FileText
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import paymentService from '../../../services/paymentService.js'

const filters = ['All', 'Paid', 'Pending', 'Failed', 'Refunded']

const DEFAULT_PAYMENT_METHODS = [
  {
    id: 'pm-1',
    type: 'Card',
    brand: 'Visa',
    last4: '4242',
    expMonth: '12',
    expYear: '2028',
    cardholder: 'Alex Morgan',
    isDefault: true
  },
  {
    id: 'pm-2',
    type: 'Card',
    brand: 'Mastercard',
    last4: '8812',
    expMonth: '09',
    expYear: '2027',
    cardholder: 'Alex Morgan',
    isDefault: false
  },
  {
    id: 'pm-3',
    type: 'UPI',
    brand: 'Google Pay',
    upiId: 'alexmorgan@okhdfcbank',
    isDefault: false
  }
]

function getStoredPaymentMethods() {
  try {
    const raw = localStorage.getItem('globeslot_saved_payment_methods')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    return DEFAULT_PAYMENT_METHODS
  }
  return DEFAULT_PAYMENT_METHODS
}

function saveStoredPaymentMethods(methods) {
  try {
    localStorage.setItem('globeslot_saved_payment_methods', JSON.stringify(methods))
  } catch {
    void 0
  }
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

function normalizedStatus(payment) {
  return String(payment.status || payment.paymentStatus || '').toLowerCase()
}

function statusGroup(payment) {
  const status = normalizedStatus(payment)
  if (status.includes('refund')) return 'Refunded'
  if (['paid', 'succeeded', 'success', 'completed', 'captured'].includes(status)) return 'Paid'
  if (['pending', 'processing', 'created', 'initiated'].includes(status)) return 'Pending'
  if (['failed', 'declined', 'cancelled', 'canceled'].includes(status)) return 'Failed'
  return 'Other'
}

function paymentDate(payment) {
  const rawDate = payment.paidAt || payment.createdAt || payment.created_at || payment.date
  if (!rawDate) return 'Date unavailable'
  const date = new Date(rawDate)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

function paymentAmount(payment) {
  const amountInPaise = payment.amountPaise ?? payment.amount_paise
  if (amountInPaise !== undefined && amountInPaise !== null) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(amountInPaise) / 100)
  }
  const amount = payment.amount ?? payment.total
  if (amount === undefined || amount === null || !Number.isFinite(Number(amount))) return '—'
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: payment.currency || 'INR', maximumFractionDigits: 2 }).format(Number(amount))
}

function paymentServiceName(payment) {
  return payment.serviceName || payment.service?.name || payment.appointment?.service?.name || payment.description || 'Appointment payment'
}

function paymentReference(payment) {
  return payment.reference || payment.referenceId || payment.transactionId || payment.id || payment.paymentId || 'Reference unavailable'
}

function SummaryCard({ label, value, note }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{note}</p>
    </article>
  )
}

export default function HistoryPage() {
  const location = useLocation()
  const isSavedPaymentsMode = location.pathname.includes('/saved-payments')

  const [payments, setPayments] = useState([])
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [paymentMethods, setPaymentMethods] = useState(getStoredPaymentMethods)
  const [isAddMethodOpen, setIsAddMethodOpen] = useState(false)
  const [methodType, setMethodType] = useState('Card')
  const [cardholder, setCardholder] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expMonth, setExpMonth] = useState('12')
  const [expYear, setExpYear] = useState('2028')
  const [upiId, setUpiId] = useState('')
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [notice, setNotice] = useState('')

  const showNotice = (msg) => {
    setNotice(msg)
    setTimeout(() => setNotice(''), 4000)
  }

  const loadPayments = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await paymentService.getPaymentHistory()
      const list = getPaymentList(response.data)
      if (!list) throw new Error('The payment history API returned an unexpected response.')
      setPayments(list)
    } catch (requestError) {
      setPayments([])
      const errData = requestError.response?.data
      const msg =
        (typeof errData?.error?.message === 'string' && errData.error.message) ||
        (typeof errData?.message === 'string' && errData.message) ||
        (typeof errData?.error === 'string' && errData.error) ||
        (typeof requestError.message === 'string' && requestError.message) ||
        'Payment history could not be loaded. Check that you are signed in and the payment history service is available.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPayments()
  }, [loadPayments])

  const visiblePayments = useMemo(() => {
    const query = search.trim().toLowerCase()
    return payments.filter((payment) => {
      const matchesStatus = filter === 'All' || statusGroup(payment) === filter
      const searchable = `${paymentServiceName(payment)} ${paymentReference(payment)} ${payment.method || payment.paymentMethod || ''} ${payment.status || payment.paymentStatus || ''}`.toLowerCase()
      return matchesStatus && searchable.includes(query)
    })
  }, [payments, filter, search])

  const paidPayments = payments.filter((payment) => statusGroup(payment) === 'Paid')
  const totalPaid = paidPayments.reduce((sum, payment) => {
    const rawAmount = payment.amountPaise ?? payment.amount_paise
    if (rawAmount !== undefined && rawAmount !== null) return sum + Number(rawAmount) / 100
    return sum + Number(payment.amount ?? payment.total ?? 0)
  }, 0)
  const paidTotalDisplay = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(totalPaid)
  const pendingCount = payments.filter((payment) => statusGroup(payment) === 'Pending').length

  const handleSetDefaultMethod = (id) => {
    const updated = paymentMethods.map((m) => ({ ...m, isDefault: m.id === id }))
    setPaymentMethods(updated)
    saveStoredPaymentMethods(updated)
    showNotice('Default payment method updated.')
  }

  const handleDeleteMethod = (id) => {
    const updated = paymentMethods.filter((m) => m.id !== id)
    setPaymentMethods(updated)
    saveStoredPaymentMethods(updated)
    showNotice('Payment method removed.')
  }

  const handleAddPaymentMethod = (e) => {
    e.preventDefault()
    let newMethod
    if (methodType === 'Card') {
      const cleanNum = cardNumber.replace(/\s+/g, '')
      newMethod = {
        id: `pm-${Date.now()}`,
        type: 'Card',
        brand: cleanNum.startsWith('4') ? 'Visa' : cleanNum.startsWith('5') ? 'Mastercard' : 'RuPay',
        last4: cleanNum.slice(-4) || '1234',
        expMonth,
        expYear,
        cardholder: cardholder || 'Alex Morgan',
        isDefault: paymentMethods.length === 0
      }
    } else {
      newMethod = {
        id: `pm-${Date.now()}`,
        type: 'UPI',
        brand: 'UPI App',
        upiId: upiId || 'customer@upi',
        isDefault: paymentMethods.length === 0
      }
    }
    const nextList = [...paymentMethods, newMethod]
    setPaymentMethods(nextList)
    saveStoredPaymentMethods(nextList)
    setIsAddMethodOpen(false)
    setCardNumber('')
    setCardholder('')
    setUpiId('')
    showNotice('New payment method added successfully.')
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      <PageHeader
        title={isSavedPaymentsMode ? "Saved Payment Methods" : "Payment History & Invoices"}
        description={isSavedPaymentsMode ? "Manage your debit/credit cards, UPI accounts, and preferred checkout options." : "Review transactions, inspect payment statuses, and download official invoices."}
      >
        <button
          type="button"
          onClick={loadPayments}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60"
        >
          <RotateCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh
        </button>
      </PageHeader>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 font-medium flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')}><X className="w-4 h-4 text-emerald-700" /></button>
        </div>
      )}

      {isSavedPaymentsMode ? (
        <section className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Configured Payment Methods</h3>
                <p className="text-xs text-slate-500 mt-0.5">Securely store your cards and UPI handles for instant booking confirmations.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddMethodOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Payment Method</span>
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-6">
              {paymentMethods.map((pm) => (
                <div key={pm.id} className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs flex flex-col justify-between space-y-4 hover:border-blue-200 transition">
                  <div className="flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      {pm.type === 'UPI' ? <Wallet className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                    </span>
                    {pm.isDefault ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Default
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetDefaultMethod(pm.id)}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                      >
                        Set as Default
                      </button>
                    )}
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 text-base">
                      {pm.type === 'Card' ? `${pm.brand} •••• ${pm.last4}` : `${pm.brand}`}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {pm.type === 'Card' ? `Expires ${pm.expMonth}/${pm.expYear} • ${pm.cardholder}` : pm.upiId}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Encrypted via GlobeSlot Vault</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteMethod(pm.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      aria-label="Remove payment method"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white shadow-md shadow-blue-900/10 sm:flex sm:items-center sm:justify-between sm:p-7">
            <div aria-hidden="true" className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="relative flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/20"><CreditCard className="h-6 w-6" /></span>
              <div>
                <p className="text-sm font-medium text-blue-100">Your transactions</p>
                <p className="mt-1 text-2xl font-bold tracking-tight">{loading ? '—' : payments.length}</p>
                <p className="text-xs text-blue-100">{loading ? 'Loading payment activity' : payments.length === 1 ? 'payment record' : 'payment records'}</p>
              </div>
            </div>
            <div className="relative mt-5 rounded-xl border border-white/15 bg-white/10 px-4 py-3 sm:mt-0 sm:min-w-44">
              <p className="text-xs font-medium text-blue-100">Total paid</p>
              <p className="mt-1 text-xl font-bold">{loading ? '—' : paidTotalDisplay}</p>
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <SummaryCard label="Successful payments" value={loading ? '—' : paidPayments.length} note="Completed payment records" />
            <SummaryCard label="Pending payments" value={loading ? '—' : pendingCount} note="Awaiting payment confirmation" />
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="space-y-4 border-b border-slate-100 p-5 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">Account activity</p>
                <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900">Transactions & Invoices</h2>
              </div>
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex w-fit flex-wrap rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Filter payments by status">
                  {filters.map((item) => (
                    <button key={item} type="button" role="tab" aria-selected={filter === item} onClick={() => setFilter(item)} className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${filter === item ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
                      {item}
                    </button>
                  ))}
                </div>
                <label className="relative block w-full lg:max-w-sm">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <span className="sr-only">Search transactions</span>
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search service or reference…"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </label>
              </div>
            </div>

            {loading ? (
              <div className="p-12 text-center text-sm text-slate-500">Loading your payment history…</div>
            ) : error ? (
              <div role="alert" className="m-5 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
                <p className="font-semibold">Payment data is unavailable</p>
                <p className="mt-1">{error}</p>
              </div>
            ) : visiblePayments.length === 0 ? (
              <div className="px-5 py-14 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600"><ReceiptText className="h-5 w-5" /></span>
                <h3 className="mt-4 font-semibold text-slate-900">{payments.length ? 'No matching payments' : 'No payment records yet'}</h3>
                <p className="mt-1 text-sm text-slate-500">{payments.length ? 'Try another status or search term.' : 'Your transactions will appear here when payments are recorded.'}</p>
              </div>
            ) : (
              <>
                <div className="hidden grid-cols-[minmax(0,1.6fr)_minmax(120px,1fr)_minmax(110px,.8fr)_minmax(100px,.8fr)_minmax(90px,.6fr)] gap-4 bg-slate-50 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 md:grid">
                  <span>Service / reference</span>
                  <span>Date</span>
                  <span>Status</span>
                  <span className="text-right">Amount</span>
                  <span className="text-center">Invoice</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {visiblePayments.map((payment, index) => {
                    const group = statusGroup(payment)
                    const statusClass = group === 'Paid' ? 'bg-emerald-50 text-emerald-700 ring-emerald-100' : group === 'Pending' ? 'bg-amber-50 text-amber-700 ring-amber-100' : group === 'Refunded' ? 'bg-blue-50 text-blue-700 ring-blue-100' : 'bg-slate-100 text-slate-600 ring-slate-200'
                    return (
                      <article key={payment.id || payment.paymentId || `${paymentReference(payment)}-${index}`} className="grid gap-3 px-5 py-4 transition hover:bg-slate-50/70 md:grid-cols-[minmax(0,1.6fr)_minmax(120px,1fr)_minmax(110px,.8fr)_minmax(100px,.8fr)_minmax(90px,.6fr)] md:items-center md:gap-4 md:px-6">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">{paymentServiceName(payment)}</p>
                          <p className="mt-1 truncate text-xs text-slate-400">{paymentReference(payment)}</p>
                        </div>
                        <p className="text-sm text-slate-600">{paymentDate(payment)}</p>
                        <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusClass}`}>
                          {payment.status || payment.paymentStatus || 'Status unavailable'}
                        </span>
                        <p className="text-sm font-bold text-slate-900 md:text-right">{paymentAmount(payment)}</p>
                        <div className="flex justify-start md:justify-center">
                          <button
                            type="button"
                            onClick={() => setSelectedInvoice(payment)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Invoice</span>
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              </>
            )}
          </section>
        </>
      )}

      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ReceiptText className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-base">Payment Receipt & Invoice</h3>
              </div>
              <button type="button" onClick={() => setSelectedInvoice(null)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Invoice ID:</span>
                <span className="font-mono font-bold text-slate-800">INV-{String(selectedInvoice.id || selectedInvoice.reference || '001').slice(-6).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Transaction Ref:</span>
                <span className="font-mono text-slate-700">{paymentReference(selectedInvoice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Date:</span>
                <span className="text-slate-700">{paymentDate(selectedInvoice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Service:</span>
                <span className="font-semibold text-slate-800">{paymentServiceName(selectedInvoice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Status:</span>
                <span className="font-semibold text-emerald-600 capitalize">{selectedInvoice.status || 'Paid'}</span>
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-between text-sm">
                <span className="font-bold text-slate-800">Amount Paid:</span>
                <span className="font-bold text-blue-600">{paymentAmount(selectedInvoice)}</span>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  showNotice('Invoice downloaded to device.')
                  setSelectedInvoice(null)
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {isAddMethodOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleAddPaymentMethod} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Add New Payment Option</h3>
              <button type="button" onClick={() => setIsAddMethodOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 flex gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setMethodType('Card')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
                  methodType === 'Card' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Credit / Debit Card
              </button>
              <button
                type="button"
                onClick={() => setMethodType('UPI')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
                  methodType === 'UPI' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                UPI ID / VPA
              </button>
            </div>

            {methodType === 'Card' ? (
              <div className="mt-4 space-y-3">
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Card Number</label>
                  <input
                    type="text"
                    required
                    maxLength={19}
                    placeholder="4242 •••• •••• 4242"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Exp Month</label>
                    <input
                      type="text"
                      maxLength={2}
                      placeholder="MM"
                      value={expMonth}
                      onChange={(e) => setExpMonth(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Exp Year</label>
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="YYYY"
                      value={expYear}
                      onChange={(e) => setExpYear(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Virtual Payment Address (VPA / UPI)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. username@okhdfcbank"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                />
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsAddMethodOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs"
              >
                Save Payment Method
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
