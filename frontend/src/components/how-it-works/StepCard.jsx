export default function StepCard({ number, title, description }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-[#36202C] border border-blue-200/70 dark:border-[#603149] text-blue-600 dark:text-[#E879A5] flex items-center justify-center font-bold text-sm shrink-0">
        {number}
      </div>
      <div>
        <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-[#F0DCE6] leading-snug">
          {title}
        </h3>
        <p className="text-sm text-neutral-500 dark:text-[#D2AFC1] mt-1 leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  )
}
