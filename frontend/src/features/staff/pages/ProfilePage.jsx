import PageHeader from '../../../components/common/PageHeader.jsx'

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Profile"
        subtitle="Manage your personal credentials, bio, and service specialization."
      />
      <div className="p-6 bg-white rounded-xl border border-slate-200 space-y-4 max-w-xl">
        <div>
          <label className="block text-sm font-medium text-slate-700">Display Name</label>
          <input
            type="text"
            defaultValue="Dr. Carol Vance"
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Specialization</label>
          <input
            type="text"
            defaultValue="General Practitioner & Diagnostics"
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
      </div>
    </div>
  )
}
