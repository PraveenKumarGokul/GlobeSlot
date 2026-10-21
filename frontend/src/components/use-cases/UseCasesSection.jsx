import UseCaseCard from './UseCaseCard.jsx'

export default function UseCasesSection() {
  return (
    <section id="solutions" className="relative bg-white text-slate-900 py-12 sm:py-16 lg:py-20 border-t border-slate-200/80 overflow-hidden scroll-mt-16 sm:scroll-mt-20">
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
          <UseCaseCard />

          <div className="lg:col-span-4 flex justify-center items-center w-full py-4 sm:py-6 lg:py-0">
            <img
              src="/reminder.png"
              alt="Automated appointment reminders and scheduling preview"
              className="w-full max-w-70 sm:max-w-xs md:max-w-sm lg:max-w-md xl:max-w-105 h-auto object-contain rounded-xl sm:rounded-2xl shadow-sm"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
