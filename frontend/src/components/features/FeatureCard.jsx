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
    <div className="group relative bg-[#F8FAFC] dark:bg-[#1F1219] hover:bg-white dark:hover:bg-[#2B1922] rounded-2xl p-6 border border-slate-200/80 dark:border-[#472B39] hover:border-blue-500/40 dark:hover:border-[#E879A5]/50 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col items-center text-center">
      <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-[#36202C] group-hover:bg-blue-600 dark:group-hover:bg-[#472337] text-blue-600 dark:text-[#E879A5] group-hover:text-white flex items-center justify-center transition-colors mb-4 shadow-2xs">
        <Icon className="w-6 h-6 stroke-[1.8]" />
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-[#F0DCE6] mb-2 group-hover:text-blue-600 dark:group-hover:text-[#E879A5] transition-colors">
        {title}
      </h3>
      <p className="text-xs text-slate-500 dark:text-[#D2AFC1] leading-relaxed">
        {desc}
      </p>
    </div>
  )
}

