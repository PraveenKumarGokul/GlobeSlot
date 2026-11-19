import { memo } from 'react'
import { Building2, Stethoscope, Store, Layers, Pill } from 'lucide-react'

const CATEGORY_MAP = {
  hospitals: { label: 'Hospitals', icon: Building2, badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  clinics: { label: 'Clinics', icon: Stethoscope, badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  shops: { label: 'Shops', icon: Store, badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  'service desks': { label: 'Service Desks', icon: Layers, badgeClass: 'bg-purple-50 text-purple-700 border-purple-200' },
  servicedesks: { label: 'Service Desks', icon: Layers, badgeClass: 'bg-purple-50 text-purple-700 border-purple-200' },
  pharmacies: { label: 'Pharmacies', icon: Pill, badgeClass: 'bg-amber-50 text-amber-700 border-amber-200' }
}

export function normalizeCustomerCategory(cat) {
  const c = String(cat || '').toLowerCase()
  if (c.includes('hospital')) return 'Hospitals'
  if (c.includes('clinic')) return 'Clinics'
  if (c.includes('shop') || c.includes('salon')) return 'Shops'
  if (c.includes('desk') || c.includes('service desk')) return 'Service Desks'
  if (c.includes('pharm') || c.includes('lab')) return 'Pharmacies'
  return 'Clinics'
}

export function getCustomerCategoryIcon(cat) {
  const key = normalizeCustomerCategory(cat).toLowerCase()
  return CATEGORY_MAP[key]?.icon || Stethoscope
}

export function getCustomerCategoryBadgeClass(cat) {
  const key = normalizeCustomerCategory(cat).toLowerCase()
  return CATEGORY_MAP[key]?.badgeClass || 'bg-blue-50 text-blue-700 border-blue-200'
}

function CustomerCategoryBadge({ category, className = '', showIcon = true }) {
  const label = normalizeCustomerCategory(category)
  const Icon = getCustomerCategoryIcon(category)
  const badgeClass = getCustomerCategoryBadgeClass(category)

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${badgeClass} ${className}`}>
      {showIcon && <Icon className="w-3.5 h-3.5" />}
      <span>{label}</span>
    </span>
  )
}

export default memo(CustomerCategoryBadge)
