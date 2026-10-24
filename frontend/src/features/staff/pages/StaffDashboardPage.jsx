import PageHeader from '../../../components/common/PageHeader.jsx'
import DailyQueue from '../components/DailyQueue.jsx'

export default function StaffDashboardPage() {
  const queue = [
    { customerName: 'John Smith', service: 'Physical Therapy', duration: '45 mins', time: '09:00 AM', status: 'In Progress' },
    { customerName: 'Sarah Jenkins', service: 'Consultation', duration: '30 mins', time: '10:00 AM', status: 'Up Next' },
    { customerName: 'Michael Chang', service: 'Checkup', duration: '30 mins', time: '11:15 AM', status: 'Scheduled' }
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Workspace"
        subtitle="View your daily assignments, patient queue, and schedule."
      />
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Today's Queue</h3>
        <DailyQueue queue={queue} />
      </div>
    </div>
  )
}
