import { useCallback, useEffect, useMemo, useState } from 'react'
import { CreditCard, RotateCw, Search, ReceiptText } from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import paymentService from '../../../services/paymentService.js'

const filters = ['All', 'Paid', 'Pending', 'Failed', 'Refunded']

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
  const [payments, setPayments] = useState([])
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8">
      <PageHeader title="Payment History" description="Review your transactions and payment status in one place.">
        <button type="button" onClick={loadPayments} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60">
          <RotateCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh
        </button>
      </PageHeader>

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white shadow-md shadow-blue-900/10 sm:flex sm:items-center sm:justify-between sm:p-7">
        <div aria-hidden="true" className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/20"><CreditCard className="h-6 w-6" /></span>
          <div><p className="text-sm font-medium text-blue-100">Your transactions</p><p className="mt-1 text-2xl font-bold tracking-tight">{loading ? '—' : payments.length}</p><p className="text-xs text-blue-100">{loading ? 'Loading payment activity' : payments.length === 1 ? 'payment record' : 'payment records'}</p></div>
        </div>
        <div className="relative mt-5 rounded-xl border border-white/15 bg-white/10 px-4 py-3 sm:mt-0 sm:min-w-44">
          <p className="text-xs font-medium text-blue-100">Total paid</p><p className="mt-1 text-xl font-bold">{loading ? '—' : paidTotalDisplay}</p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <SummaryCard label="Successful payments" value={loading ? '—' : paidPayments.length} note="Completed payment records" />
        <SummaryCard label="Pending payments" value={loading ? '—' : pendingCount} note="Awaiting payment confirmation" />
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 border-b border-slate-100 p-5 sm:px-6">
          <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">Account activity</p><h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900">Transactions</h2></div>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex w-fit flex-wrap rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Filter payments by status">
              {filters.map((item) => <button key={item} type="button" role="tab" aria-selected={filter === item} onClick={() => setFilter(item)} className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${filter === item ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{item}</button>)}
            </div>
            <label className="relative block w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <span className="sr-only">Search transactions</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search service or reference…" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100" />
            </label>
          </div>
        </div>

        {loading ? <div className="p-12 text-center text-sm text-slate-500">Loading your payment history…</div> : error ? (
          <div role="alert" className="m-5 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900"><p className="font-semibold">Payment data is unavailable</p><p className="mt-1">{error}</p></div>
        ) : visiblePayments.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600"><ReceiptText className="h-5 w-5" /></span>
            <h3 className="mt-4 font-semibold text-slate-900">{payments.length ? 'No matching payments' : 'No payment records yet'}</h3>
            <p className="mt-1 text-sm text-slate-500">{payments.length ? 'Try another status or search term.' : 'Your transactions will appear here when payments are recorded.'}</p>
          </div>
        ) : (
          <>
            <div className="hidden grid-cols-[minmax(0,1.6fr)_minmax(130px,1fr)_minmax(120px,.8fr)_minmax(100px,.8fr)] gap-4 bg-slate-50 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 md:grid">
              <span>Service / reference</span><span>Date</span><span>Status</span><span className="text-right">Amount</span>
            </div>
            <div className="divide-y divide-slate-100">
              {visiblePayments.map((payment, index) => {
                const group = statusGroup(payment)
                const statusClass = group === 'Paid' ? 'bg-emerald-50 text-emerald-700 ring-emerald-100' : group === 'Pending' ? 'bg-amber-50 text-amber-700 ring-amber-100' : group === 'Refunded' ? 'bg-blue-50 text-blue-700 ring-blue-100' : 'bg-slate-100 text-slate-600 ring-slate-200'
                return (
                  <article key={payment.id || payment.paymentId || `${paymentReference(payment)}-${index}`} className="grid gap-3 px-5 py-4 transition hover:bg-slate-50/70 md:grid-cols-[minmax(0,1.6fr)_minmax(130px,1fr)_minmax(120px,.8fr)_minmax(100px,.8fr)] md:items-center md:gap-4 md:px-6">
                    <div className="min-w-0"><p className="truncate font-semibold text-slate-900">{paymentServiceName(payment)}</p><p className="mt-1 truncate text-xs text-slate-400">{paymentReference(payment)}</p></div>
                    <p className="text-sm text-slate-600">{paymentDate(payment)}</p>
                    <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusClass}`}>{payment.status || payment.paymentStatus || 'Status unavailable'}</span>
                    <p className="text-sm font-bold text-slate-900 md:text-right">{paymentAmount(payment)}</p>
                  </article>
                )
              })}
            </div>
          </>
        )}
      </section>
    </div>
  )
}
