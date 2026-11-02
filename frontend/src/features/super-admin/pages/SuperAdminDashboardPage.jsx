import PageHeader from '../../../components/common/PageHeader.jsx'
import PlatformStats from '../components/PlatformStats.jsx'

export default function SuperAdminDashboardPage() {
  const stats = [
    { label: 'Total Tenants', value: '128', change: '+12% from last month' },
    { label: 'Active Users', value: '4,520', change: '+8% from last month' },
    { label: 'System Uptime', value: '99.98%', change: 'Optimal' },
    { label: 'Monthly Recurring Revenue', value: '$42,800', change: '+15% from last month' }
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Super Admin Dashboard"
        subtitle="Platform-level monitoring, multi-tenant overview, and system analytics."
      />
      <PlatformStats stats={stats} />
    </div>
  )
}
