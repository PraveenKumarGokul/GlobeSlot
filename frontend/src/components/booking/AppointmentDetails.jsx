import { Clock, MapPin, DollarSign } from 'lucide-react'

export default function AppointmentDetails() {
  return (
    <div className="py-3 border-b border-neutral-100 dark:border-[#472B39]">
      <h4 className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-[#FCE7F0] mb-1.5 leading-snug">
        Cardiology & General Health Consultation
      </h4>
      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600 dark:text-[#D2AFC1]">
        <div className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-neutral-400 dark:text-[#B894A5] shrink-0" />
          <span>45 mins</span>
        </div>
        <span className="text-neutral-300">•</span>
        <div className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-neutral-400 dark:text-[#B894A5] shrink-0" />
          <span>Room 304</span>
        </div>
        <span className="text-neutral-300">•</span>
        <div className="flex items-center gap-1 font-medium text-neutral-800 dark:text-[#F0DCE6]">
          <DollarSign className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>$65 Copay</span>
        </div>
      </div>
    </div>
  )
}
