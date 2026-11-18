export default function TenantCard({ tenant = {} }) {
  return (
    <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm">
      <h4 className="text-base font-semibold text-slate-900">{tenant.name || 'Tenant Name'}</h4>
      <p className="text-sm text-slate-500 mt-1">{tenant.plan || 'Standard Plan'}</p>
      <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
        <span>Status: {tenant.status || 'Active'}</span>
        <span>{tenant.usersCount || 0} Users</span>
      </div>
    </div>
  )
}
