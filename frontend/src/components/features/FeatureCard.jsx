export default function FeatureCard({ badge, title, description, children }) {
  return (
    <article className="flex flex-col">
      <div className="bg-[#e8f2fe] rounded-2xl sm:rounded-3xl p-5 sm:p-6 aspect-4/3 flex items-center justify-center relative overflow-hidden shadow-inner border border-blue-200/60">
        {children}
      </div>
      <span className="text-xs font-bold tracking-wider text-blue-500 uppercase mt-5 sm:mt-6">
        {badge}
      </span>
      <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2 leading-snug">
        {title}
      </h3>
      <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
        {description}
      </p>
    </article>
  )
}
