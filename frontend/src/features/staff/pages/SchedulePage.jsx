import PageHeader from '../../../components/common/PageHeader.jsx'

export default function SchedulePage() {
  const shifts = [
    { day: 'Monday', hours: '08:00 AM - 04:00 PM', location: 'Downtown Main Clinic' },
    { day: 'Tuesday', hours: '08:00 AM - 04:00 PM', location: 'Downtown Main Clinic' },
    { day: 'Wednesday', hours: '10:00 AM - 06:00 PM', location: 'Westside Wellness Center' },
    { day: 'Thursday', hours: '08:00 AM - 04:00 PM', location: 'Downtown Main Clinic' },
    { day: 'Friday', hours: '08:00 AM - 02:00 PM', location: 'Downtown Main Clinic' }
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weekly Working Schedule"
        subtitle="Operational shift hours and assigned service locations."
      />
      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
        {shifts.map((shift, idx) => (
          <div key={idx} className="p-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-slate-800">{shift.day}</p>
              <p className="text-xs text-slate-400 mt-0.5">{shift.location}</p>
            </div>
            <span className="text-sm font-medium text-slate-700">{shift.hours}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
