import { Calendar, Check, ArrowRight } from 'lucide-react'

const benefits = [
  'A clear ticket page that feels like your brand',
  'Easy booking on any device with UTC and local-time confirmations',
  'Simple ticket changes and clear confirmation updates',
]

export default function BenefitsSection() {
  return (
    <section id="benefits" className="relative bg-white dark:bg-[#140C11] text-slate-900 dark:text-[#FCE7F0] py-16 sm:py-20 lg:py-28 border-t border-slate-100 dark:border-[#472B39] overflow-hidden scroll-mt-16 sm:scroll-mt-20 transition-colors">
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="relative w-full max-w-lg lg:max-w-none mx-auto pb-10 pr-6 sm:pb-12 sm:pr-8">
            <div className="relative">
              <img
                src="/reception.png"
                alt="Hospitality reception desk"
                className="w-full h-auto block drop-shadow-2xl"
              />
            </div>

            <div className="absolute bottom-2 right-0 sm:bottom-4 sm:right-2 bg-white dark:bg-[#1F1219] text-slate-900 dark:text-[#FCE7F0] rounded-2xl p-4 sm:p-5 shadow-2xl border border-slate-100 dark:border-[#472B39] flex items-center gap-3.5 sm:gap-4 max-w-[92%] sm:max-w-md z-20">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5 sm:w-6 sm:h-6 stroke-2" />
              </div>
              <div className="pr-1 text-left">
                <p className="text-sm sm:text-base font-bold text-[#142B4D] dark:text-[#FCE7F0] leading-tight">
                  Your appointment ticket is ready.
                </p>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-[#D2AFC1] mt-1 font-medium">
                  GS-1021 · City Hospital, Wing B
                </p>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-[#D2AFC1] mt-0.5 font-medium">
                  21 Oct · 10:30 UTC / 11:30 London
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center max-w-xl mx-auto lg:max-w-none lg:mx-0 w-full text-left">
            <span className="text-xs sm:text-sm font-bold tracking-wider text-[#472337] dark:text-[#E879A5] uppercase mb-3 sm:mb-4">
              CLEAR FOR EVERYONE.
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#142B4D] dark:text-[#FCE7F0] leading-[1.15] mb-4 sm:mb-5">
              Clear tickets start before visitors arrive.
            </h2>

            <p className="text-base sm:text-lg text-slate-600 dark:text-[#D2AFC1] leading-relaxed max-w-xl font-normal mb-6 sm:mb-8">
              A ticket experience that feels clear, consistent, and easy to understand. No app to download, no account to create — just a simple link, a clear time, and a confirmation that works everywhere.
            </p>

            <ul className="space-y-3 sm:space-y-3.5 w-full mb-8">
              {benefits.map((benefit, index) => (
                <li
                  key={index}
                  className="flex items-center gap-3 text-sm sm:text-base font-medium text-slate-700 dark:text-[#F0DCE6]"
                >
                  <Check className="w-4 h-4 text-blue-600 dark:text-[#E879A5] shrink-0 stroke-[2.5]" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-blue-600 hover:text-blue-700 transition-colors group"
            >
              <span>Explore the booking experience</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
