import HeroContent from './HeroContent.jsx'
import HeroActions from './HeroActions.jsx'
import BookingPreview from '../booking/BookingPreview.jsx'

const clientTypes = [
  {
    name: 'HOSPITALS',
    className: 'font-bold tracking-widest text-sm sm:text-base md:text-lg text-slate-500 hover:text-slate-700 transition-colors uppercase select-none',
  },
  {
    name: 'Clinics',
    className: 'font-serif italic font-semibold text-base sm:text-lg md:text-xl text-slate-500 hover:text-slate-700 transition-colors select-none',
  },
  {
    name: 'SHOPS',
    className: 'font-black tracking-widest text-sm sm:text-base md:text-lg text-slate-500 hover:text-slate-700 transition-colors uppercase select-none',
  },
  {
    name: 'Service desks',
    className: 'font-medium tracking-normal text-sm sm:text-base md:text-lg text-slate-500 hover:text-slate-700 transition-colors select-none',
  },
  {
    name: 'PHARMACIES',
    className: 'font-bold tracking-wider text-sm sm:text-base md:text-lg text-slate-500 hover:text-slate-700 transition-colors uppercase select-none',
  },
]

export default function HeroSection() {
  return (
    <div>
      <section id="hero" className="relative bg-slate-50 text-slate-900 min-h-[calc(100vh-5rem)] flex items-center overflow-hidden scroll-mt-20">
        <div className="absolute inset-0 bg-[radial-gradient(#2563eb14_1px,transparent_1px)] bg-size-[24px_24px] pointer-events-none opacity-60" />
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-blue-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-indigo-600/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 w-full px-6 sm:px-8 lg:px-10 py-10 sm:py-14 lg:py-20 items-center">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-16 items-center">
            <div className="flex flex-col justify-center max-w-xl mx-auto lg:max-w-none lg:mx-0 w-full">
              <HeroContent />
              <HeroActions />
            </div>

            <div className="w-full flex justify-center lg:justify-end">
              <BookingPreview />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-12 sm:py-16 border-t border-slate-100 text-slate-500">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs sm:text-sm font-medium tracking-wide text-slate-400 mb-8 sm:mb-10">
            Ticket booking for hospitals, shops, and service desks worldwide
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-6 sm:gap-8 md:gap-12 w-full">
            {clientTypes.map((client) => (
              <span key={client.name} className={client.className}>
                {client.name}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
