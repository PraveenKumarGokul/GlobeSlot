import PageHeader from '../../../components/common/PageHeader.jsx'

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Platform Settings"
        subtitle="Configure system-wide parameters, security policies, and integrations."
      />
      <div className="p-6 bg-white rounded-xl border border-slate-200 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Platform Brand Name</label>
          <input
            type="text"
            defaultValue="GlobeSlot"
            className="mt-1 max-w-md w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Support Email</label>
          <input
            type="email"
            defaultValue="support@globeslot.com"
            className="mt-1 max-w-md w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
      </div>
    </div>
  )
}
