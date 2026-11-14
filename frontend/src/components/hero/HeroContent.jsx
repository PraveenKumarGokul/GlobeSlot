export default function HeroContent() {
  return (
    <div className="flex flex-col items-start text-left">

      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-950 dark:text-[#FCE7F0] leading-[1.08] sm:leading-[1.12]">
        Sell tickets and book slots{' '}
        <span className="text-[#E879A5]">
          across every timezone.
        </span>
      </h1>

      <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-[#D2AFC1] max-w-xl font-normal leading-relaxed">
        Publish customizable ticket pages and slot reservation links in minutes. Empower global attendees to book with instant calendar sync, automated reminders, and zero scheduling friction.
      </p>
    </div>
  )
}
