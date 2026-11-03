import {
  Building2,
  Stethoscope,
  Store,
  Layers,
  Pill,
} from 'lucide-react'

const iconMap = {
  Building2,
  Stethoscope,
  Store,
  Layers,
  Pill,
}

export default function FeatureCard({ icon, title, desc }) {
  const Icon = typeof icon === 'string' ? iconMap[icon] || Building2 : icon

  return (
    <div className="group relative bg-[#F8FAFC] hover:bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-blue-500/40 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col items-center text-center">
      <div className="w-12 h-12 rounded-xl bg-blue-50 group-hover:bg-blue-600 text-blue-600 group-hover:text-white flex items-center justify-center transition-colors mb-4 shadow-2xs">
        <Icon className="w-6 h-6 stroke-[1.8]" />
      </div>
      <h3 className="text-base font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
        {title}
      </h3>
      <p className="text-xs text-slate-500 leading-relaxed">
        {desc}
      </p>
    </div>
  )
}

