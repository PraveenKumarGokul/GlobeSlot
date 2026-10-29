import PageHeader from '../../../components/common/PageHeader.jsx'
import DataTable from '../../../components/tables/DataTable.jsx'

export default function PlatformUsersPage() {
  const columns = [
    { key: 'name', label: 'User' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Platform Role' },
    { key: 'tenant', label: 'Tenant Organization' }
  ]

  const data = [
    { name: 'Alice Walker', email: 'alice@example.com', role: 'Super Admin', tenant: 'Global Platform' },
    { name: 'Bob Roberts', email: 'bob@acme.com', role: 'Tenant Admin', tenant: 'Acme Health Clinic' },
    { name: 'Dr. Carol Vance', email: 'carol@acme.com', role: 'Staff', tenant: 'Acme Health Clinic' }
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Users"
        subtitle="Manage cross-organization identities and administrator privileges."
      />
      <DataTable columns={columns} data={data} />
    </div>
  )
}
