import PageHeader from '../../../components/common/PageHeader.jsx'

export default function BillingPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription & Billing"
        subtitle="Manage your SaaS plan, payment methods, and invoices."
      />
      <div className="p-6 bg-white rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-slate-900">Current Plan: Professional Tier</h4>
            <p className="text-sm text-slate-500">$99 / month • Renews on 1st of next month</p>
          </div>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full">
            Active
          </span>
        </div>
      </div>
    </div>
  )
}
