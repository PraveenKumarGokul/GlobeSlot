import PageHeader from '../../../components/common/PageHeader.jsx'
import SearchBar from '../../../components/common/SearchBar.jsx'
import TenantCard from '../components/TenantCard.jsx'

export default function TenantsPage() {
  const tenants = [
    { name: 'Acme Health Clinic', plan: 'Enterprise', status: 'Active', usersCount: 34 },
    { name: 'Zenith Wellness Spa', plan: 'Pro', status: 'Active', usersCount: 18 },
    { name: 'Apex Legal Consultants', plan: 'Enterprise', status: 'Active', usersCount: 52 }
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Tenant Management"
          subtitle="Provision, monitor, and configure multi-tenant organizations."
        />
        <div className="w-full sm:w-72">
          <SearchBar placeholder="Search tenants..." />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tenants.map((tenant, idx) => (
          <TenantCard key={idx} tenant={tenant} />
        ))}
      </div>
    </div>
  )
}
