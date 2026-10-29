import AppointmentCard from './AppointmentCard.jsx'

export default function DailyQueue({ queue = [] }) {
  if (!queue.length) {
    return <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200">No appointments in the queue today.</div>
  }

  return (
    <div className="space-y-3">
      {queue.map((item, idx) => (
        <AppointmentCard key={idx} appointment={item} />
      ))}
    </div>
  )
}
