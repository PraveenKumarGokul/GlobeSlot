import { Globe } from 'lucide-react'

function InstagramIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

function LinkedinIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

const productLinks = [
  { label: 'Appointment tickets', href: '#features' },
  { label: 'UTC scheduling', href: '#features' },
  { label: 'Payments', href: '#features' },
  { label: 'Locations', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
]

const audienceLinks = [
  { label: 'Hospitals & clinics', href: '#solutions' },
  { label: 'Shops & retail', href: '#solutions' },
  { label: 'Pharmacies & labs', href: '#solutions' },
  { label: 'Service counters', href: '#solutions' },
]

const supportLinks = [
  { label: 'Help center', href: '#faq' },
  { label: 'Guides & stories', href: '#faq' },
  { label: 'About Globeslot', href: '#features' },
  { label: 'Contact us', href: '#contact' },
]

export default function Footer() {
  return (
    <footer className="w-full bg-white text-slate-900 border-t border-slate-200">
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 lg:pt-20 pb-4 sm:pb-6">
        <div className="flex flex-col lg:flex-row justify-between gap-12 lg:gap-16 items-start">
          <div className="flex flex-col items-start max-w-sm">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault()
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="flex items-center space-x-3 cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-linear-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Globe className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Globeslot
              </span>
            </a>

            <p className="text-slate-600 text-sm leading-relaxed mt-4 font-normal">
              Global appointment ticketing. <span className="whitespace-nowrap">UTC-based.</span> Locally understood.
            </p>

            <div className="flex items-center gap-3 mt-6">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-12 lg:gap-16 xl:gap-20">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-4 tracking-tight">
                Product
              </h4>
              <ul className="space-y-3">
                {productLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-slate-600 hover:text-blue-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus-visible:rounded-xs inline-block"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-4 tracking-tight">
                Made for you
              </h4>
              <ul className="space-y-3">
                {audienceLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-slate-600 hover:text-blue-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus-visible:rounded-xs inline-block"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-4 tracking-tight">
                A little support
              </h4>
              <ul className="space-y-3">
                {supportLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-slate-600 hover:text-blue-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus-visible:rounded-xs inline-block"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm text-slate-500">
          <p>© 2026 Globeslot. Global appointment ticketing.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <a
              href="#privacy"
              className="text-slate-500 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus-visible:rounded-xs"
            >
              Privacy
            </a>
            <a
              href="#terms"
              className="text-slate-500 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus-visible:rounded-xs"
            >
              Terms
            </a>
            <div className="flex items-center gap-2 text-slate-600">
              <span
                className="w-2 h-2 rounded-full bg-blue-600 inline-block shrink-0"
                aria-hidden="true"
              />
              <span>UTC-based scheduling</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
