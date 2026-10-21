export default function StepCard({ number, title, description }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200/70 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0">
        {number}
      </div>
      <div>
        <h3 className="text-base sm:text-lg font-bold text-neutral-900 leading-snug">
          {title}
        </h3>
        <p className="text-sm text-neutral-500 mt-1 leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  )
}
