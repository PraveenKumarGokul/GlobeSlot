import PageHeader from '../../../components/common/PageHeader.jsx'
import DataTable from '../../../components/tables/DataTable.jsx'

export default function HistoryPage() {
  const columns = [
    { key: 'service', label: 'Service' },
    { key: 'provider', label: 'Provider' },
    { key: 'date', label: 'Date' },
    { key: 'status', label: 'Status' }
  ]

  const history = [
    { service: 'General Consultation', provider: 'Dr. Carol Vance', date: 'Sep 15, 2026', status: 'Completed' },
    { service: 'Diagnostic Review', provider: 'Nurse Taylor', date: 'Aug 20, 2026', status: 'Completed' }
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointment History"
        subtitle="Review past consultations, diagnoses, and completed visits."
      />
      <DataTable columns={columns} data={history} />
    </div>
  )
}
