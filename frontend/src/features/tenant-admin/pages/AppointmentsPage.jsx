import PageHeader from '../../../components/common/PageHeader.jsx'
import SearchBar from '../../../components/common/SearchBar.jsx'
import AppointmentList from '../components/AppointmentList.jsx'

export default function AppointmentsPage() {
  const appointments = [
    { customerName: 'Emma Watson', service: 'Consultation', staffName: 'Dr. Carol Vance', time: '10:00 AM', status: 'Confirmed' },
    { customerName: 'David Miller', service: 'General Checkup', staffName: 'Dr. Carol Vance', time: '11:30 AM', status: 'Pending' },
    { customerName: 'Sophia Lee', service: 'Follow-up', staffName: 'Nurse Taylor', time: '02:00 PM', status: 'Confirmed' }
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Appointments Management"
          subtitle="View and manage customer bookings, slots, and service calendars."
        />
        <div className="w-full sm:w-72">
          <SearchBar placeholder="Search appointments..." />
        </div>
      </div>
      <AppointmentList appointments={appointments} />
    </div>
  )
}
