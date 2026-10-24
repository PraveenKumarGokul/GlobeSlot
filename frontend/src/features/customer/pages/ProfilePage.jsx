import PageHeader from '../../../components/common/PageHeader.jsx'

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Profile"
        subtitle="Manage your personal contact details and communication preferences."
      />
      <div className="p-6 bg-white rounded-xl border border-slate-200 space-y-4 max-w-xl">
        <div>
          <label className="block text-sm font-medium text-slate-700">Full Name</label>
          <input
            type="text"
            defaultValue="Emma Watson"
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Phone Number</label>
          <input
            type="tel"
            defaultValue="+1 (555) 234-5678"
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
      </div>
    </div>
  )
}
