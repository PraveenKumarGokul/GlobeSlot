import { BrandLogo } from '../../../common/index.js'
import { useThemeContext } from '../../../../context/ThemeContext.jsx'

export default function ContactAdminHeader() {
  const { platformBranding } = useThemeContext()

  return (
    <div className="text-center mb-4 sm:mb-5">
      <div className="w-10 h-10 rounded-xl mx-auto mb-2 shadow-md shadow-[#472337]/20 flex items-center justify-center p-1 bg-white dark:bg-[#2B1922] border border-slate-100 dark:border-[#472B39]">
        <BrandLogo alt="" className="w-6 h-6 object-contain" />
      </div>
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-[#FCE7F0]">
        Contact Administrator
      </h2>
      <p className="text-xs text-slate-500 dark:text-[#D2AFC1] mt-1 leading-relaxed max-w-sm mx-auto">
        Contact your organization administrator for account access, permissions, or system assistance.
      </p>
    </div>
  )
}
