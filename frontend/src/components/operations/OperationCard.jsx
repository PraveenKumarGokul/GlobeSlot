export default function OperationCard({ icon: Icon, title, description }) {
  return (
    <article className="flex flex-col bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-blue-200/80 transition-all group">
      <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200/60 text-blue-600 flex items-center justify-center font-bold mb-5 group-hover:bg-blue-600 group-hover:text-white transition-colors shrink-0">
        <Icon className="w-6 h-6 stroke-2" />
      </div>
      <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug mb-2">
        {title}
      </h3>
      <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
        {description}
      </p>
    </article>
  )
}
