import PageHeader from '../../../components/common/PageHeader.jsx'

export default function SystemHealthPage() {
  const services = [
    { name: 'Core API Gateway', status: 'Healthy', latency: '42ms' },
    { name: 'Database Cluster (Primary)', status: 'Healthy', latency: '12ms' },
    { name: 'Authentication / OAuth Service', status: 'Healthy', latency: '65ms' },
    { name: 'Background Task Workers', status: 'Healthy', latency: '8ms' }
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Health"
        subtitle="Real-time telemetry, infrastructure status, and latency monitoring."
      />
      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
        {services.map((svc, idx) => (
          <div key={idx} className="p-4 flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-800">{svc.name}</p>
              <p className="text-xs text-slate-400 mt-0.5">Latency: {svc.latency}</p>
            </div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
              {svc.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
