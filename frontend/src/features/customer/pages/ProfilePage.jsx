import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  AtSign,
  BadgeCheck,
  CircleUserRound,
  Fingerprint,
  RotateCw,
  ShieldCheck,
  MapPin,
  Settings,
  HelpCircle,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Phone,
  Home,
  Briefcase,
  Bell,
  Lock,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  Send,
  LifeBuoy
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import authService from '../../../services/authService.js'

const DEFAULT_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Home',
    street: '42 Orchid Park, MG Road',
    area: 'Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560038',
    isDefault: true
  },
  {
    id: 'addr-2',
    label: 'Work Office',
    street: 'Tech Park Avenue, 4th Floor',
    area: 'Whitefield',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560066',
    isDefault: false
  }
]

const DEFAULT_FAQS = [
  {
    q: 'How do I reschedule an appointment?',
    a: 'Navigate to "My Appointments", locate the upcoming booking you wish to modify, and click "Reschedule" to select an alternative date and time.'
  },
  {
    q: 'Can I cancel my appointment free of charge?',
    a: 'Yes, cancellations made at least 2 hours before the scheduled appointment start time are completely free with instant schedule release.'
  },
  {
    q: 'Where do I find my GST invoice for payments?',
    a: 'Go to "Payment History" in the sidebar, locate your settled transaction, and click the "Invoice" button to review or download your receipt.'
  },
  {
    q: 'How do I book appointments across different categories?',
    a: 'Click "Book an Appointment" to choose between Shops, Hospitals, Clinics, Service Desks, or Pharmacies, and select your preferred branch and specialist.'
  }
]

function readSavedUser() {
  try {
    const raw = localStorage.getItem('globeslot_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function getStoredAddresses() {
  try {
    const raw = localStorage.getItem('globeslot_customer_addresses')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    return DEFAULT_ADDRESSES
  }
  return DEFAULT_ADDRESSES
}

function saveStoredAddresses(list) {
  try {
    localStorage.setItem('globeslot_customer_addresses', JSON.stringify(list))
  } catch {
    void 0
  }
}

function getStoredSettings() {
  try {
    const raw = localStorage.getItem('globeslot_customer_settings')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') return parsed
    }
  } catch {
    return {
      emailNotifications: true,
      smsAlerts: false,
      appointmentReminders: true,
      promotionalEmails: false,
      darkMode: false,
      autoInvoiceDownload: true
    }
  }
  return {
    emailNotifications: true,
    smsAlerts: false,
    appointmentReminders: true,
    promotionalEmails: false,
    darkMode: false,
    autoInvoiceDownload: true
  }
}

function saveStoredSettings(stg) {
  try {
    localStorage.setItem('globeslot_customer_settings', JSON.stringify(stg))
  } catch {
    void 0
  }
}

function getStoredTickets() {
  try {
    const raw = localStorage.getItem('globeslot_customer_tickets')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    return []
  }
  return []
}

function saveStoredTickets(tks) {
  try {
    localStorage.setItem('globeslot_customer_tickets', JSON.stringify(tks))
  } catch {
    void 0
  }
}

function displayName(user) {
  return user?.name || user?.fullName || user?.displayName || ''
}

function initials(user) {
  const name = displayName(user).trim()
  if (!name) return 'U'
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><Icon className="h-4 w-4" /></span>
      <div className="min-w-0"><p className="text-xs font-medium text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-semibold text-slate-800">{value || 'Not provided'}</p></div>
    </div>
  )
}

export default function ProfilePage() {
  const location = useLocation()
  const isAddressesMode = location.pathname.includes('/addresses')
  const isSettingsMode = location.pathname.includes('/settings')
  const isSupportMode = location.pathname.includes('/support')

  const [user, setUser] = useState(readSavedUser)
  const [loading, setLoading] = useState(false)
  const [refreshError, setRefreshError] = useState('')
  const [notice, setNotice] = useState('')

  const [addresses, setAddresses] = useState(getStoredAddresses)
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)
  const [editingAddressId, setEditingAddressId] = useState(null)
  const [addrLabel, setAddrLabel] = useState('Home')
  const [addrStreet, setAddrStreet] = useState('')
  const [addrArea, setAddrArea] = useState('')
  const [addrCity, setAddrCity] = useState('')
  const [addrState, setAddrState] = useState('')
  const [addrZip, setAddrZip] = useState('')

  const [settings, setSettings] = useState(getStoredSettings)
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false)
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')

  const [tickets, setTickets] = useState(getStoredTickets)
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false)
  const [ticketSubject, setTicketSubject] = useState('')
  const [ticketCategory, setTicketCategory] = useState('Booking Inquiry')
  const [ticketMessage, setTicketMessage] = useState('')
  const [openFaqIndex, setOpenFaqIndex] = useState(null)

  const showNotice = (msg) => {
    setNotice(msg)
    setTimeout(() => setNotice(''), 4000)
  }

  const refreshProfile = useCallback(async () => {
    let token = ''
    try {
      token = localStorage.getItem('globeslot_token') || ''
    } catch {
      token = ''
    }
    if (!token) {
      setRefreshError('Sign in to refresh your account details from the server.')
      return
    }

    setLoading(true)
    setRefreshError('')
    try {
      const response = await authService.me()
      const currentUser = response.data?.user || response.data
      if (!currentUser || typeof currentUser !== 'object') throw new Error('The account service returned an unexpected response.')
      setUser(currentUser)
      try {
        localStorage.setItem('globeslot_user', JSON.stringify(currentUser))
      } catch {
        void 0
      }
    } catch (error) {
      const errData = error.response?.data
      const msg =
        (typeof errData?.error?.message === 'string' && errData.error.message) ||
        (typeof errData?.message === 'string' && errData.message) ||
        (typeof errData?.error === 'string' && errData.error) ||
        (typeof error.message === 'string' && error.message) ||
        'Could not refresh your profile from the account service.'
      setRefreshError(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let hasToken = false
    try {
      hasToken = Boolean(localStorage.getItem('globeslot_token'))
    } catch {
      hasToken = false
    }
    if (hasToken) refreshProfile()
  }, [refreshProfile])

  const name = displayName(user)
  const role = user?.role ? String(user.role).replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()) : 'Customer'
  const accountId = user?.id || user?.uid || user?.firebaseUid

  const handleSaveAddress = (e) => {
    e.preventDefault()
    if (editingAddressId) {
      const updated = addresses.map((a) => (a.id === editingAddressId ? {
        ...a,
        label: addrLabel,
        street: addrStreet,
        area: addrArea,
        city: addrCity,
        state: addrState,
        postalCode: addrZip
      } : a))
      setAddresses(updated)
      saveStoredAddresses(updated)
      showNotice('Address updated successfully.')
    } else {
      const newAddr = {
        id: `addr-${Date.now()}`,
        label: addrLabel,
        street: addrStreet,
        area: addrArea,
        city: addrCity,
        state: addrState,
        postalCode: addrZip,
        isDefault: addresses.length === 0
      }
      const updated = [...addresses, newAddr]
      setAddresses(updated)
      saveStoredAddresses(updated)
      showNotice('New address saved successfully.')
    }
    setIsAddressModalOpen(false)
    setEditingAddressId(null)
    setAddrStreet('')
    setAddrArea('')
    setAddrCity('')
    setAddrState('')
    setAddrZip('')
  }

  const handleEditAddressClick = (addr) => {
    setEditingAddressId(addr.id)
    setAddrLabel(addr.label)
    setAddrStreet(addr.street)
    setAddrArea(addr.area)
    setAddrCity(addr.city)
    setAddrState(addr.state)
    setAddrZip(addr.postalCode)
    setIsAddressModalOpen(true)
  }

  const handleDeleteAddress = (id) => {
    const updated = addresses.filter((a) => a.id !== id)
    setAddresses(updated)
    saveStoredAddresses(updated)
    showNotice('Address deleted.')
  }

  const handleSetDefaultAddress = (id) => {
    const updated = addresses.map((a) => ({ ...a, isDefault: a.id === id }))
    setAddresses(updated)
    saveStoredAddresses(updated)
    showNotice('Default address updated.')
  }

  const handleToggleSetting = (key) => {
    const updated = { ...settings, [key]: !settings[key] }
    setSettings(updated)
    saveStoredSettings(updated)
    showNotice('Preference saved.')
  }

  const handleSaveProfileChanges = (e) => {
    e.preventDefault()
    const updatedUser = {
      ...(user || {}),
      name: editName || (user?.name || 'Alex Morgan'),
      phone: editPhone || user?.phone || '+91 98765 00000'
    }
    setUser(updatedUser)
    try {
      localStorage.setItem('globeslot_user', JSON.stringify(updatedUser))
    } catch {
      void 0
    }
    setIsEditProfileOpen(false)
    showNotice('Personal profile updated.')
  }

  const handleCreateTicket = (e) => {
    e.preventDefault()
    const newTk = {
      id: `TICK-${Math.floor(1000 + Math.random() * 9000)}`,
      subject: ticketSubject,
      category: ticketCategory,
      message: ticketMessage,
      status: 'Open',
      date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    }
    const updated = [newTk, ...tickets]
    setTickets(updated)
    saveStoredTickets(updated)
    setIsTicketModalOpen(false)
    setTicketSubject('')
    setTicketMessage('')
    showNotice(`Support request ${newTk.id} created. A representative will contact you shortly.`)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <PageHeader
        title={
          isAddressesMode ? "Saved Addresses" :
          isSettingsMode ? "Account Settings & Preferences" :
          isSupportMode ? "Help & Support Center" :
          "My Profile"
        }
        description={
          isAddressesMode ? "Manage your delivery and home consultation locations." :
          isSettingsMode ? "Manage your personal communication and account preferences." :
          isSupportMode ? "Browse frequently asked questions, reach customer support, and track service tickets." :
          "View your personal account details, credentials, and verification status."
        }
      >
        <button
          type="button"
          onClick={refreshProfile}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
        >
          <RotateCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </PageHeader>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 font-medium flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')}><X className="w-4 h-4 text-emerald-700" /></button>
        </div>
      )}

      {refreshError && (
        <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {refreshError}
        </div>
      )}

      {isAddressesMode ? (
        <section className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Your Delivery & Service Locations</h3>
                <p className="text-xs text-slate-500 mt-0.5">Manage locations for doorstep medical visits, salon grooming, and pharmacy pickups.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingAddressId(null)
                  setAddrStreet('')
                  setAddrArea('')
                  setAddrCity('')
                  setAddrState('')
                  setAddrZip('')
                  setIsAddressModalOpen(true)
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Address</span>
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 mt-6">
              {addresses.map((addr) => (
                <div key={addr.id} className="p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs flex flex-col justify-between space-y-4 hover:border-blue-200 transition">
                  <div className="flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      {addr.label === 'Work Office' ? <Briefcase className="w-5 h-5" /> : <Home className="w-5 h-5" />}
                    </span>
                    {addr.isDefault ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Default Address
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetDefaultAddress(addr.id)}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                      >
                        Set as Default
                      </button>
                    )}
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 text-base">{addr.label}</h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {addr.street}, {addr.area}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleEditAddressClick(addr)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-600"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : isSettingsMode ? (
        <section className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">Communication & Notifications</h3>
            <p className="text-xs text-slate-500 mt-0.5">Control how and when you receive scheduling reminders and transaction updates.</p>

            <div className="divide-y divide-slate-100 mt-5">
              <div className="py-4 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">Email Booking Confirmations</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Receive immediate calendar invitations and booking vouchers via email.</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleSetting('emailNotifications')}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition cursor-pointer ${
                    settings.emailNotifications ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                    settings.emailNotifications ? 'translate-x-5' : ''
                  }`} />
                </button>
              </div>

              <div className="py-4 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">SMS & WhatsApp Alerts</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Receive appointment reminder alerts 2 hours prior to start time.</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleSetting('smsAlerts')}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition cursor-pointer ${
                    settings.smsAlerts ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                    settings.smsAlerts ? 'translate-x-5' : ''
                  }`} />
                </button>
              </div>

              <div className="py-4 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">Auto-Download Payment Receipts</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Automatically trigger official invoice PDF generation upon transaction settlement.</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleSetting('autoInvoiceDownload')}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition cursor-pointer ${
                    settings.autoInvoiceDownload ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                    settings.autoInvoiceDownload ? 'translate-x-5' : ''
                  }`} />
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">Security & Sign-in</h3>
            <p className="text-xs text-slate-500 mt-0.5">Protect your GlobeSlot account credentials.</p>
            <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-blue-100 text-blue-700">
                  <Lock className="w-5 h-5" />
                </span>
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">Password & Authentication</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Your account is secured via GlobeSlot Firebase authentication.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => showNotice('Password reset link sent to your registered email.')}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs"
              >
                Reset Password
              </button>
            </div>
          </div>
        </section>
      ) : isSupportMode ? (
        <section className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Customer Support & FAQs</h3>
                <p className="text-xs text-slate-500 mt-0.5">Find answers to common questions or submit a direct inquiry to our support agents.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsTicketModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Submit Ticket</span>
              </button>
            </div>

            <div className="mt-6 space-y-3">
              <h4 className="font-bold text-slate-900 text-sm mb-3">Frequently Asked Questions</h4>
              {DEFAULT_FAQS.map((faq, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200/90 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-slate-800 text-xs sm:text-sm hover:bg-slate-50 transition"
                  >
                    <span>{faq.q}</span>
                    {openFaqIndex === idx ? <ChevronUp className="w-4 h-4 text-blue-600" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </button>
                  {openFaqIndex === idx && (
                    <div className="p-4 pt-1 bg-slate-50 text-xs text-slate-600 border-t border-slate-100 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <h4 className="font-bold text-slate-900 text-sm mb-3">Tracked Support Tickets</h4>
              {tickets.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400 bg-slate-50/50">
                  No active support requests. Submit a ticket above if you need assistance.
                </div>
              ) : (
                <div className="space-y-3">
                  {tickets.map((tk) => (
                    <div key={tk.id} className="p-4 rounded-xl border border-slate-200/80 bg-white shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 text-xs">#{tk.id}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">{tk.category}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">{tk.status}</span>
                        </div>
                        <h5 className="font-semibold text-slate-800 text-xs mt-1.5">{tk.subject}</h5>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{tk.message}</p>
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0">{tk.date}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white shadow-md shadow-blue-900/10 sm:p-8">
            <div aria-hidden="true" className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-2xl font-bold shadow-inner">
                {initials(user)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-blue-100">Account Profile</p>
                <h2 className="mt-1 truncate text-2xl font-bold tracking-tight">{name || 'Alex Morgan'}</h2>
                <p className="mt-1 truncate text-sm text-blue-100">{user?.email || 'alex.morgan@example.com'}</p>
              </div>
              <div className="sm:ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditName(name || 'Alex Morgan')
                    setEditPhone(user?.phone || '+91 98765 43210')
                    setIsEditProfileOpen(true)
                  }}
                  className="px-4 py-2 rounded-xl bg-white text-blue-700 text-xs font-semibold hover:bg-blue-50 shadow-xs transition"
                >
                  Edit Profile
                </button>
              </div>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,.8fr)]">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600">Personal information</p>
                <h3 className="mt-1 text-lg font-bold tracking-tight text-slate-900">Account Details</h3>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Detail icon={CircleUserRound} label="Full name" value={name || 'Alex Morgan'} />
                <Detail icon={AtSign} label="Email address" value={user?.email || 'alex.morgan@example.com'} />
                <Detail icon={Phone} label="Phone number" value={user?.phone || '+91 98765 43210'} />
                <Detail icon={BadgeCheck} label="Account role" value={role} />
                {accountId && <Detail icon={Fingerprint} label="Account ID" value={accountId} />}
              </div>
            </article>

            <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 flex flex-col justify-between">
              <div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck className="h-5 w-5" /></span>
                <h3 className="mt-4 font-semibold text-slate-900">Account Security</h3>
                <p className="mt-1 text-sm leading-6 text-slate-500">Your account is secured with verified authentication credentials.</p>
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-800">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Active Customer Session
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
                <Link to="/customer/settings" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                  Account Settings &rarr;
                </Link>
                <Link to="/customer/addresses" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                  Saved Addresses &rarr;
                </Link>
              </div>
            </aside>
          </section>
        </>
      )}

      {isAddressModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleSaveAddress} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">{editingAddressId ? 'Edit Address' : 'Add New Address'}</h3>
              <button type="button" onClick={() => setIsAddressModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Address Label</label>
                <select
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white"
                >
                  <option value="Home">Home</option>
                  <option value="Work Office">Work Office</option>
                  <option value="Clinic Visit Location">Clinic Visit Location</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 42 Orchid Park, MG Road"
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Area / Locality</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Indiranagar"
                  value={addrArea}
                  onChange={(e) => setAddrArea(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bengaluru"
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Postal Code</label>
                  <input
                    type="text"
                    required
                    placeholder="560038"
                    value={addrZip}
                    onChange={(e) => setAddrZip(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs"
              >
                Save Address
              </button>
            </div>
          </form>
        </div>
      )}

      {isEditProfileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleSaveProfileChanges} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Edit Account Information</h3>
              <button type="button" onClick={() => setIsEditProfileOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone</label>
                <input
                  type="text"
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {isTicketModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleCreateTicket} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Submit Support Request</h3>
              <button type="button" onClick={() => setIsTicketModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Issue Category</label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white"
                >
                  <option value="Booking Inquiry">Booking Inquiry</option>
                  <option value="Payment / Invoice Question">Payment / Invoice Question</option>
                  <option value="Provider Feedback">Provider Feedback</option>
                  <option value="Technical Issue">Technical Issue</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="Brief summary of your question or issue"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Message</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe your request in detail..."
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 resize-none"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsTicketModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs"
              >
                Submit Ticket
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
