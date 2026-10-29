import PageHeader from '../../../components/common/PageHeader.jsx'

export default function ServicesPage() {
  const services = [
    { title: 'General Consultation', duration: '30 mins', price: '$50' },
    { title: 'Comprehensive Diagnostic', duration: '60 mins', price: '$120' },
    { title: 'Follow-up Session', duration: '15 mins', price: '$30' }
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services Catalog"
        subtitle="Define service categories, pricing, duration, and buffer periods."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {services.map((svc, idx) => (
          <div key={idx} className="p-5 bg-white rounded-xl border border-slate-200">
            <h4 className="font-semibold text-slate-900">{svc.title}</h4>
            <div className="mt-2 flex items-center justify-between text-sm text-slate-500">
              <span>{svc.duration}</span>
              <span className="font-semibold text-indigo-600">{svc.price}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
