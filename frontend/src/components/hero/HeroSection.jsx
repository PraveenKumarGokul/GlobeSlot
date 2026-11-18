import HeroContent from './HeroContent.jsx'
import HeroActions from './HeroActions.jsx'
import BookingPreview from '../booking/BookingPreview.jsx'


export default function HeroSection() {
  return (
    <div>
      <section id="hero" className="relative bg-slate-50 text-slate-900 dark:bg-[#1F1219] dark:text-[#FCE7F0] min-h-[calc(100vh-5rem)] flex items-center overflow-hidden scroll-mt-20">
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

    </div>
  )
}
