import { Link } from 'react-router-dom'
import { BrandLogo } from '../../../components/common/index.js'
import { useThemeContext } from '../../../context/ThemeContext.jsx'
import ContactAdminInformation from '../../../components/auth/contact-admin/information/Information.jsx'
import ContactAdminForm from '../../../components/auth/contact-admin/form/Form.jsx'

export default function ContactAdminPage() {
  const { platformBranding } = useThemeContext()

  return (
    <div className="h-screen w-full bg-[#F8FAFC] dark:bg-[#140C11] flex overflow-hidden transition-colors">
      <div className="flex flex-col lg:flex-row w-full h-full overflow-hidden">
        <ContactAdminInformation />
        <div className="relative flex-1 bg-[#F8FAFC] dark:bg-[#140C11] flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 h-full overflow-hidden">
          <div className="lg:hidden w-full max-w-135 mb-2.5 flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="w-7 h-7 shrink-0">
                <BrandLogo alt="" />
              </div>
              <span className="text-base font-bold text-slate-900 dark:text-[#FCE7F0]">
                {platformBranding.platformName || 'Globeslot'}
              </span>
            </Link>
          </div>

          <div className="w-full max-w-135 bg-white dark:bg-[#1F1219] rounded-3xl shadow-xl shadow-slate-200/70 dark:shadow-black/30 border border-slate-100 dark:border-[#472B39] p-5 sm:p-6 lg:p-7 relative z-10">
            <ContactAdminForm />
          </div>
        </div>
      </div>
    </div>
  )
}
