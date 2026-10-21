import { ArrowRight, ArrowUpRight } from 'lucide-react'

export default function CTASection() {
  return (
    <section id="signup" className="relative w-full bg-[#E8F0FE] text-[#172F53] py-20 sm:py-28 lg:py-36 overflow-hidden border-t border-blue-200/50 scroll-mt-16 sm:scroll-mt-20">
      <div id="contact" className="scroll-mt-24" />
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-16 xl:gap-20 items-start">
          <div className="flex flex-col items-start text-left w-full max-w-lg lg:max-w-xl">
            <p className="text-xs sm:text-[13px] font-bold tracking-widest text-[#2458DF] uppercase mb-3 sm:mb-4">
              ONE PLATFORM. WORLDWIDE.
            </p>

            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[54px] xl:text-[62px] font-normal tracking-tight text-[#172F53] leading-[1.08] sm:leading-[1.1] wrap-break-word">
              Every appointment.
              <br className="hidden sm:inline" /> Everywhere.
            </h2>
          </div>

          <div className="flex flex-col items-start text-left w-full gap-5 sm:gap-7 lg:gap-8 max-w-xl">
            <p className="text-base sm:text-lg lg:text-[19px] xl:text-xl text-[#5A6E8C] leading-relaxed font-normal">
              Bring your locations, appointment tickets, and UTC schedules together with Globeslot.
            </p>

            <div className="flex flex-col items-start gap-3.5 sm:gap-4 w-full">
              <a
                href="#signup"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl font-semibold text-white bg-[#2458DF] hover:bg-blue-700 transition-all shadow-md shadow-blue-600/20 active:scale-[0.98] text-center text-sm sm:text-base group focus-visible:outline-2 focus-visible:outline-[#2458DF] focus-visible:outline-offset-2"
              >
                <span>Start your free 14-day trial</span>
                <ArrowRight className="ml-2 w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-base font-semibold text-[#2458DF] hover:text-blue-700 transition-colors group focus-visible:outline-2 focus-visible:outline-[#2458DF] focus-visible:outline-offset-2 rounded"
              >
                <span>Prefer a tour? Book a 15-minute walkthrough</span>
                <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
