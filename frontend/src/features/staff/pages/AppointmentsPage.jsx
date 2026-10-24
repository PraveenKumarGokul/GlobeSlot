import PageHeader from '../../../components/common/PageHeader.jsx'
import SearchBar from '../../../components/common/SearchBar.jsx'
import DailyQueue from '../components/DailyQueue.jsx'

export default function AppointmentsPage() {
  const appointments = [
    { customerName: 'John Smith', service: 'Physical Therapy', duration: '45 mins', time: '09:00 AM', status: 'In Progress' },
    { customerName: 'Sarah Jenkins', service: 'Consultation', duration: '30 mins', time: '10:00 AM', status: 'Up Next' },
    { customerName: 'Michael Chang', service: 'Checkup', duration: '30 mins', time: '11:15 AM', status: 'Scheduled' },
    { customerName: 'Emily Clark', service: 'Diagnostic Review', duration: '30 mins', time: '02:00 PM', status: 'Scheduled' }
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Staff Appointments"
          subtitle="Manage assigned appointments and update customer session statuses."
        />
        <div className="w-full sm:w-72">
          <SearchBar placeholder="Search appointments..." />
        </div>
      </div>
      <DailyQueue queue={appointments} />
    </div>
  )
}
