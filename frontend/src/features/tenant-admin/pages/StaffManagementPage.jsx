import PageHeader from '../../../components/common/PageHeader.jsx'
import StaffRoster from '../components/StaffRoster.jsx'

export default function StaffManagementPage() {
  const staff = [
    { name: 'Dr. Carol Vance', role: 'Lead Practitioner', specialty: 'General Practice' },
    { name: 'Nurse Taylor', role: 'Staff Nurse', specialty: 'Patient Care' },
    { name: 'Mark Davis', role: 'Therapist', specialty: 'Physiotherapy' }
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Management"
        subtitle="Manage working hours, practitioner assignments, and services roster."
      />
      <StaffRoster staffMembers={staff} />
    </div>
  )
}
