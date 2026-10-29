import PageHeader from '../../../components/common/PageHeader.jsx'

export default function BranchesPage() {
  const branches = [
    { name: 'Downtown Main Clinic', address: '123 Main St, Metro City', phone: '+1 (555) 123-4567' },
    { name: 'Westside Wellness Center', address: '456 West Blvd, Metro City', phone: '+1 (555) 987-6543' }
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Branches"
        subtitle="Manage branch locations, operational hours, and facility resources."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {branches.map((branch, idx) => (
          <div key={idx} className="p-5 bg-white rounded-xl border border-slate-200">
            <h4 className="font-semibold text-slate-900">{branch.name}</h4>
            <p className="text-sm text-slate-500 mt-1">{branch.address}</p>
            <p className="text-xs text-slate-400 mt-2">{branch.phone}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
