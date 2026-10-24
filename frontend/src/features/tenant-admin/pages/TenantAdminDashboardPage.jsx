import PageHeader from '../../../components/common/PageHeader.jsx'
import AppointmentList from '../components/AppointmentList.jsx'

export default function TenantAdminDashboardPage() {
  const upcomingAppointments = [
    { customerName: 'Emma Watson', service: 'Consultation', staffName: 'Dr. Carol Vance', time: '10:00 AM', status: 'Confirmed' },
    { customerName: 'David Miller', service: 'General Checkup', staffName: 'Dr. Carol Vance', time: '11:30 AM', status: 'Pending' }
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenant Administration"
        subtitle="Manage business operations, appointments, staff scheduling, and branch services."
      />
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">Today's Schedule</h3>
        <AppointmentList appointments={upcomingAppointments} />
      </div>
    </div>
  )
}
