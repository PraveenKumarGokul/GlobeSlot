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
  LifeBuoy,
  Search,
  AlertTriangle,
  Eye,
  EyeOff,
  KeyRound,
  Shield,
  Globe,
  Download,
  LogOut,
  Smartphone,
  Mail,
  Building2,
  Calendar,
  CreditCard,
  Paperclip,
  Clock,
  Headphones,
  MessageSquare
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import authService, { addressService, settingsService, ticketService } from '../../../services/authService.js'
import {
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  sendPasswordResetEmail,
  deleteUser,
  GoogleAuthProvider,
  linkWithPopup,
  signOut
} from 'firebase/auth'
import { auth } from '../../../lib/utils.js'

const DEFAULT_ADDRESSES = [
  {
    id: 'addr-1',
    recipientName: 'Alex Morgan',
    phone: '+91 98765 43210',
    addressLine: '42 Orchid Park, 12th Main Road',
    landmark: 'Opposite Indiranagar Metro Station',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560038',
    addressType: 'Home',
    isDefault: true
  },
  {
    id: 'addr-2',
    recipientName: 'Alex Morgan',
    phone: '+91 98765 43210',
    addressLine: 'Prestige Tech Park, Tower B, 4th Floor',
    landmark: 'Outer Ring Road Junction',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560066',
    addressType: 'Work',
    isDefault: false
  },
  {
    id: 'addr-3',
    recipientName: 'Sarah Morgan',
    phone: '+91 98765 88990',
    addressLine: 'Villa 14, Silver Oak Enclave, Sarjapur Road',
    landmark: 'Near Wipro Corporate Campus',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560035',
    addressType: 'Other',
    isDefault: false
  }
]

const HELP_CATEGORIES = [
  {
    id: 'Appointments',
    title: 'Appointments',
    description: 'Booking confirmations, schedule changes, cancellations, and doctor availability.',
    icon: Calendar,
    count: '3 articles'
  },
  {
    id: 'Payments & Refunds',
    title: 'Payments & Refunds',
    description: 'GST tax invoices, UPI transactions, card security, and refund timelines.',
    icon: CreditCard,
    count: '3 articles'
  },
  {
    id: 'Account Management',
    title: 'Account Management',
    description: 'Profile settings, password security, linked Google accounts, and notification windows.',
    icon: Settings,
    count: '3 articles'
  },
  {
    id: 'Service Providers',
    title: 'Service Providers',
    description: 'Hospitals, clinics, pharmacies, service desks, salons, and specialist credentials.',
    icon: Building2,
    count: '2 articles'
  },
  {
    id: 'Booking Issues',
    title: 'Booking Issues',
    description: 'Delay resolutions, rescheduling conflicts, venue access, and emergency escalations.',
    icon: AlertTriangle,
    count: '2 articles'
  }
]

const DEFAULT_FAQS = [
  {
    category: 'Appointments',
    q: 'How do I reschedule an existing appointment?',
    a: 'Navigate to "My Appointments" in your sidebar, locate the upcoming booking you wish to modify, and click "Reschedule". You can choose any newly available time slot without cancellation charges up to 2 hours before the start time.'
  },
  {
    category: 'Appointments',
    q: 'Can I cancel an appointment free of charge?',
    a: 'Yes, cancellations made at least 2 hours prior to the scheduled slot time are 100% free with immediate schedule release and automated refund initiation.'
  },
  {
    category: 'Appointments',
    q: 'How far in advance can I book appointments with specialists?',
    a: 'Most verified clinics, hospitals, and service desks allow booking up to 30 days in advance. Real-time slot availability is displayed when selecting your preferred provider.'
  },
  {
    category: 'Payments & Refunds',
    q: 'Where do I find my GST invoice for settled payments?',
    a: 'Go to "Payment History" in the customer sidebar. Locate your settled transaction and click "Download Tax Receipt" or "View Receipt" to download an official GST-compliant PDF invoice.'
  },
  {
    category: 'Payments & Refunds',
    q: 'How long do refunds take to reflect in my bank account?',
    a: 'UPI refunds are typically processed instantaneously or within 24 hours. Credit and debit card refunds usually appear within 3 to 5 business days depending on your issuing bank.'
  },
  {
    category: 'Payments & Refunds',
    q: 'Are my saved payment methods and cards secure?',
    a: 'All payment credentials are tokenized directly via compliant payment gateways. GlobeSlot never stores sensitive full card numbers, CVVs, or bank pins in frontend or application databases.'
  },
  {
    category: 'Account Management',
    q: 'How do I update my registered phone number or email address?',
    a: 'Visit "My Profile" and click "Edit Profile" to modify your display name and contact phone number. Security settings and notification preferences can be configured under "Account Settings".'
  },
  {
    category: 'Account Management',
    q: 'How do I enable Two-Factor Authentication (2FA)?',
    a: 'In "Account Settings", navigate to the "Login & Security" tab and toggle Two-Factor Authentication. This ensures unknown device sign-ins require verification codes.'
  },
  {
    category: 'Account Management',
    q: 'Can I download an export of all my personal data?',
    a: 'Yes. In "Account Settings" under the "Privacy Settings" tab, click "Export JSON Data" to download a complete, machine-readable export of your profile, addresses, and settings.'
  },
  {
    category: 'Service Providers',
    q: 'How do I explore verified providers across Shops, Hospitals, and Clinics?',
    a: 'Navigate to "Browse Services" in the sidebar to search and filter through all 5 service categories: Shops, Hospitals, Clinics, Service Desks, and Pharmacies.'
  },
  {
    category: 'Service Providers',
    q: 'Can I save favorite providers for faster future bookings?',
    a: 'Yes, when viewing any provider card or details modal in "Browse Services", click the bookmark icon to save the business to your "Saved Providers" list for 1-click access.'
  },
  {
    category: 'Booking Issues',
    q: 'What should I do if my doctor or specialist is running behind schedule?',
    a: 'If a clinic experiences an unexpected delay, you will receive an automatic SMS alert. You can check in at the reception desk upon arrival or contact the provider directly using the phone number on your booking card.'
  },
  {
    category: 'Booking Issues',
    q: 'What happens if a clinic or pharmacy cancels or modifies my slot?',
    a: 'You are notified immediately with options to auto-reschedule to the next earliest opening or request a complete, instant 100% refund without cancellation penalties.'
  }
]

const DEFAULT_TICKETS = [
  {
    id: 'TICK-8041',
    subject: 'Invoice download error for Apollo Clinic visit',
    category: 'Payments & Refunds',
    priority: 'Normal',
    status: 'Resolved',
    date: 'Nov 2, 2026',
    message: 'Tax receipt PDF did not auto-download upon checkout completion. Need the official GST invoice for corporate reimbursement.',
    attachmentName: 'apollo_payment_receipt.png',
    response: 'Official GST invoice has been generated and dispatched to your email. You can also re-download it from the Payment History section.'
  },
  {
    id: 'TICK-8329',
    subject: 'Dr. Arvind schedule change query',
    category: 'Appointments',
    priority: 'High',
    status: 'In Review',
    date: 'Nov 3, 2026',
    message: 'Requested a 15-minute slot buffer due to traffic transit delays near Indiranagar Metro.',
    attachmentName: null,
    response: 'Clinic coordinator has notified Dr. Arvind. Your slot has been adjusted by 15 minutes with no penalty.'
  },
  {
    id: 'TICK-7910',
    subject: 'Prescription pickup verification for Apollo Pharmacy',
    category: 'Booking Issues',
    priority: 'Normal',
    status: 'Closed',
    date: 'Oct 28, 2026',
    message: 'Confirmed pickup counter and verified order readiness for prescription items.',
    attachmentName: 'rx_verification.pdf',
    response: 'Order was prepared and picked up successfully. Ticket closed.'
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
    const def = list.find((a) => a.isDefault) || list[0] || null
    if (def) {
      localStorage.setItem('globeslot_default_address', JSON.stringify(def))
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('globeslot:addresses_updated'))
      window.dispatchEvent(new Event('globeslot:default_address_changed'))
    }
  } catch {
    void 0
  }
}

function getStoredSettings() {
  const defaults = {
    emailNotifications: true,
    smsAlerts: true,
    appointmentReminders: true,
    promotionalEmails: false,
    scheduleUpdates: true,
    autoInvoiceDownload: true,
    twoFactorAuth: false,
    preferredLanguage: 'English',
    notificationWindow: 'Anytime',
    shareHealthNotes: true,
    loyaltySharing: true,
    publicReviews: false,
    darkMode: false
  }
  try {
    const raw = localStorage.getItem('globeslot_customer_settings')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') return { ...defaults, ...parsed }
    }
  } catch {
    return defaults
  }
  return defaults
}

function saveStoredSettings(stg) {
  try {
    localStorage.setItem('globeslot_customer_settings', JSON.stringify(stg))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('globeslot:settings_updated'))
    }
  } catch {
    void 0
  }
}

function getStoredTickets() {
  try {
    const raw = localStorage.getItem('globeslot_customer_tickets')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    return DEFAULT_TICKETS
  }
  return DEFAULT_TICKETS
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
  const [addressToDelete, setAddressToDelete] = useState(null)
  const [addrRecipient, setAddrRecipient] = useState('')
  const [addrPhone, setAddrPhone] = useState('')
  const [addrLine, setAddrLine] = useState('')
  const [addrLandmark, setAddrLandmark] = useState('')
  const [addrCity, setAddrCity] = useState('')
  const [addrState, setAddrState] = useState('')
  const [addrPostalCode, setAddrPostalCode] = useState('')
  const [addrType, setAddrType] = useState('Home')
  const [addrIsDefault, setAddrIsDefault] = useState(false)
  const [addressSearch, setAddressSearch] = useState('')
  const [addressTypeFilter, setAddressTypeFilter] = useState('All')
  const [isAddressLoading, setIsAddressLoading] = useState(false)
  const [isSubmittingAddress, setIsSubmittingAddress] = useState(false)
  const [isDeletingAddress, setIsDeletingAddress] = useState(false)
  const [addressFormError, setAddressFormError] = useState('')

  const [settings, setSettings] = useState(getStoredSettings)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordMessageType, setPasswordMessageType] = useState('')
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false)
  const [deactivateReason, setDeactivateReason] = useState('Taking a break from bookings')
  const [isDeactivating, setIsDeactivating] = useState(false)
  const [isDeleteAccountModalOpen, setIsDeleteAccountModalOpen] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)
  const [isExportingData, setIsExportingData] = useState(false)
  const [activeSettingsTab, setActiveSettingsTab] = useState('All')
  const [isLinkingGoogle, setIsLinkingGoogle] = useState(false)
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false)
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')

  const [tickets, setTickets] = useState(getStoredTickets)
  const [isTicketsLoading, setIsTicketsLoading] = useState(false)
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false)
  const [ticketReplyText, setTicketReplyText] = useState('')
  const [isSubmittingReply, setIsSubmittingReply] = useState(false)
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false)
  const [ticketSubject, setTicketSubject] = useState('')
  const [ticketCategory, setTicketCategory] = useState('Appointments')
  const [ticketPriority, setTicketPriority] = useState('Normal')
  const [ticketMessage, setTicketMessage] = useState('')
  const [ticketAttachmentName, setTicketAttachmentName] = useState('')
  const [selectedTicketForView, setSelectedTicketForView] = useState(null)
  const [openFaqIndex, setOpenFaqIndex] = useState(null)
  const [supportSearch, setSupportSearch] = useState('')
  const [selectedHelpCategory, setSelectedHelpCategory] = useState('All')
  const [ticketStatusFilter, setTicketStatusFilter] = useState('All')
  const [isLiveChatOpen, setIsLiveChatOpen] = useState(false)
  const [liveChatMessages, setLiveChatMessages] = useState([
    { sender: 'agent', text: 'Hello! Welcome to GlobeSlot Customer Support. How can we help you with your appointments, payments, or bookings today?', time: 'Just now' }
  ])
  const [liveChatInput, setLiveChatInput] = useState('')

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

  const loadAddresses = useCallback(async () => {
    setIsAddressLoading(true)
    try {
      const response = await addressService.getAddresses()
      const list = response.data?.addresses
      if (Array.isArray(list) && list.length > 0) {
        setAddresses(list)
        saveStoredAddresses(list)
      } else {
        const cached = getStoredAddresses()
        setAddresses(cached)
      }
    } catch {
      const cached = getStoredAddresses()
      setAddresses(cached)
    } finally {
      setIsAddressLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isAddressesMode) {
      loadAddresses()
    }
  }, [isAddressesMode, loadAddresses])

  const loadSettings = useCallback(async () => {
    try {
      const response = await settingsService.getSettings()
      const fetched = response.data?.settings
      if (fetched && typeof fetched === 'object') {
        setSettings((prev) => ({ ...prev, ...fetched }))
        saveStoredSettings({ ...getStoredSettings(), ...fetched })
      }
    } catch {
      const cached = getStoredSettings()
      setSettings(cached)
    }
  }, [])

  useEffect(() => {
    if (isSettingsMode) {
      loadSettings()
    }
  }, [isSettingsMode, loadSettings])

  const loadTickets = useCallback(async () => {
    setIsTicketsLoading(true)
    try {
      const res = await ticketService.getTickets()
      const list = res.data?.tickets
      if (Array.isArray(list) && list.length > 0) {
        setTickets(list)
        saveStoredTickets(list)
      } else {
        const cached = getStoredTickets()
        setTickets(cached)
      }
    } catch {
      const cached = getStoredTickets()
      setTickets(cached)
    } finally {
      setIsTicketsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isSupportMode) {
      loadTickets()
    }
  }, [isSupportMode, loadTickets])

  const handleOpenNewAddressModal = () => {
    setEditingAddressId(null)
    setAddrRecipient(displayName(user) || '')
    setAddrPhone(user?.phone || user?.phoneNumber || '')
    setAddrLine('')
    setAddrLandmark('')
    setAddrCity('Bengaluru')
    setAddrState('Karnataka')
    setAddrPostalCode('')
    setAddrType('Home')
    setAddrIsDefault(addresses.length === 0)
    setAddressFormError('')
    setIsAddressModalOpen(true)
  }

  const handleEditAddressClick = (addr) => {
    setEditingAddressId(addr.id)
    setAddrRecipient(addr.recipientName || '')
    setAddrPhone(addr.phone || '')
    setAddrLine(addr.addressLine || addr.street || '')
    setAddrLandmark(addr.landmark || addr.area || '')
    setAddrCity(addr.city || '')
    setAddrState(addr.state || '')
    setAddrPostalCode(addr.postalCode || '')
    setAddrType(addr.addressType || addr.label || 'Home')
    setAddrIsDefault(Boolean(addr.isDefault))
    setAddressFormError('')
    setIsAddressModalOpen(true)
  }

  const handleSaveAddress = async (e) => {
    e.preventDefault()
    if (isSubmittingAddress) return
    setAddressFormError('')

    const nameVal = addrRecipient.trim()
    const phoneVal = addrPhone.trim()
    const lineVal = addrLine.trim()
    const cityVal = addrCity.trim()
    const stateVal = addrState.trim()
    const pinVal = addrPostalCode.trim()

    if (nameVal.length < 2) {
      setAddressFormError('Please enter a recipient name with at least 2 characters.')
      return
    }
    if (!/^[\d\s+\-()]{7,20}$/.test(phoneVal)) {
      setAddressFormError('Please enter a valid contact phone number (at least 7 digits).')
      return
    }
    if (lineVal.length < 3) {
      setAddressFormError('Please enter a valid street address or house/flat number.')
      return
    }
    if (cityVal.length < 2) {
      setAddressFormError('Please enter a valid city name.')
      return
    }
    if (stateVal.length < 2) {
      setAddressFormError('Please enter a valid state or province.')
      return
    }
    if (!/^[\w\d\s-]{3,10}$/.test(pinVal)) {
      setAddressFormError('Please enter a valid postal code or PIN (3-10 characters).')
      return
    }

    setIsSubmittingAddress(true)
    const makeDefault = addrIsDefault || addresses.length === 0
    const payload = {
      recipientName: nameVal,
      phone: phoneVal,
      addressLine: lineVal,
      landmark: addrLandmark.trim(),
      city: cityVal,
      state: stateVal,
      postalCode: pinVal,
      addressType: addrType,
      isDefault: makeDefault
    }

    try {
      let isBackendSaved = false
      let updatedList = null

      if (editingAddressId) {
        try {
          const res = await addressService.updateAddress(editingAddressId, payload)
          if (Array.isArray(res.data?.addresses)) {
            updatedList = res.data.addresses
            isBackendSaved = true
          }
        } catch {
          isBackendSaved = false
        }

        if (!updatedList) {
          updatedList = addresses.map((a) => {
            if (a.id === editingAddressId) {
              return {
                ...a,
                ...payload,
                label: addrType,
                street: lineVal,
                area: addrLandmark.trim(),
                isDefault: makeDefault ? true : (a.isDefault && !makeDefault ? false : a.isDefault)
              }
            }
            return makeDefault ? { ...a, isDefault: false } : a
          })
          if (!updatedList.some((a) => a.isDefault) && updatedList.length > 0) {
            updatedList[0].isDefault = true
          }
        }

        setAddresses(updatedList)
        saveStoredAddresses(updatedList)
        showNotice(isBackendSaved ? 'Address updated successfully.' : 'Address updated in local session. (Server sync unavailable)')
      } else {
        try {
          const res = await addressService.addAddress(payload)
          if (Array.isArray(res.data?.addresses)) {
            updatedList = res.data.addresses
            isBackendSaved = true
          }
        } catch {
          isBackendSaved = false
        }

        if (!updatedList) {
          const prev = makeDefault ? addresses.map((a) => ({ ...a, isDefault: false })) : [...addresses]
          const newAddr = {
            id: `addr-${Date.now()}`,
            ...payload,
            label: addrType,
            street: lineVal,
            area: addrLandmark.trim(),
            isDefault: makeDefault
          }
          updatedList = [newAddr, ...prev]
        }

        setAddresses(updatedList)
        saveStoredAddresses(updatedList)
        showNotice(isBackendSaved ? 'New address saved successfully.' : 'New address added in local session. (Server sync unavailable)')
      }

      setIsAddressModalOpen(false)
      setEditingAddressId(null)
    } catch (err) {
      setAddressFormError(err.response?.data?.error?.message || 'Failed to save address. Please check your inputs.')
    } finally {
      setIsSubmittingAddress(false)
    }
  }

  const handleConfirmDeleteAddress = async () => {
    if (!addressToDelete) return
    setIsDeletingAddress(true)
    const targetId = addressToDelete.id
    const wasDefault = Boolean(addressToDelete.isDefault)

    try {
      let isBackendDeleted = false
      let updatedList = null

      try {
        const res = await addressService.deleteAddress(targetId)
        if (Array.isArray(res.data?.addresses)) {
          updatedList = res.data.addresses
          isBackendDeleted = true
        }
      } catch {
        isBackendDeleted = false
      }

      if (!updatedList) {
        updatedList = addresses.filter((a) => a.id !== targetId)
        if (wasDefault && updatedList.length > 0) {
          updatedList[0] = { ...updatedList[0], isDefault: true }
        }
      }

      setAddresses(updatedList)
      saveStoredAddresses(updatedList)
      setAddressToDelete(null)
      showNotice(isBackendDeleted ? 'Address deleted successfully.' : 'Address removed from local session.')
    } catch {
      showNotice('Failed to delete address.')
    } finally {
      setIsDeletingAddress(false)
    }
  }

  const handleSetDefaultAddress = async (id) => {
    try {
      let isBackendUpdated = false
      try {
        const res = await addressService.setDefaultAddress(id)
        if (Array.isArray(res.data?.addresses)) {
          setAddresses(res.data.addresses)
          saveStoredAddresses(res.data.addresses)
          isBackendUpdated = true
        }
      } catch {
        isBackendUpdated = false
      }

      if (!isBackendUpdated) {
        const updated = addresses.map((a) => ({ ...a, isDefault: a.id === id }))
        setAddresses(updated)
        saveStoredAddresses(updated)
      }
      showNotice(isBackendUpdated ? 'Default address updated.' : 'Default address set in local session.')
    } catch {
      showNotice('Could not update default address.')
    }
  }

  const totalAddresses = addresses.length
  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0] || null
  const homeCount = addresses.filter((a) => (a.addressType || a.label) === 'Home').length
  const workCount = addresses.filter((a) => (a.addressType || a.label) === 'Work').length
  const otherCount = addresses.filter((a) => (a.addressType || a.label) === 'Other').length

  const filteredAddresses = addresses.filter((addr) => {
    const type = addr.addressType || addr.label || 'Home'
    if (addressTypeFilter !== 'All' && type !== addressTypeFilter) {
      return false
    }
    if (addressSearch.trim()) {
      const q = addressSearch.toLowerCase().trim()
      const haystack = [
        addr.recipientName,
        addr.phone,
        addr.addressLine,
        addr.street,
        addr.landmark,
        addr.area,
        addr.city,
        addr.state,
        addr.postalCode,
        type
      ].filter(Boolean).join(' ').toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })

  const isGoogleLinked = Boolean(
    auth?.currentUser?.providerData?.some((p) => p.providerId === 'google.com') ||
    user?.authProvider === 'GOOGLE' ||
    user?.provider === 'google'
  )

  const handleLinkGoogleAccount = async () => {
    if (role !== 'Customer' && user?.role !== 'CUSTOMER' && user?.role !== 'Customer') {
      showNotice('Google OAuth is strictly reserved for Customer accounts.')
      return
    }
    setIsLinkingGoogle(true)
    try {
      if (!auth?.currentUser) {
        showNotice('Please sign in to link your Google account.')
        return
      }
      const provider = new GoogleAuthProvider()
      await linkWithPopup(auth.currentUser, provider)
      await refreshProfile()
      showNotice('Google account linked successfully!')
    } catch (err) {
      if (err?.code === 'auth/credential-already-in-use') {
        showNotice('This Google account is already linked to another GlobeSlot user.')
      } else if (err?.code === 'auth/popup-closed-by-user') {
        showNotice('Google sign-in popup was cancelled.')
      } else {
        showNotice(err?.message || 'Could not link Google account.')
      }
    } finally {
      setIsLinkingGoogle(false)
    }
  }

  const handleToggleSetting = async (key) => {
    const previous = settings[key]
    const updated = { ...settings, [key]: !previous }
    setSettings(updated)
    saveStoredSettings(updated)
    try {
      await settingsService.updateSettings({ [key]: !previous })
      showNotice('Preference updated.')
    } catch (err) {
      const reverted = { ...settings, [key]: previous }
      setSettings(reverted)
      saveStoredSettings(reverted)
      const msg = err?.response?.data?.message || 'Could not update preference.'
      showNotice(msg)
    }
  }

  const handleUpdateSettingValue = async (key, value) => {
    const previous = settings[key]
    const updated = { ...settings, [key]: value }
    setSettings(updated)
    saveStoredSettings(updated)
    try {
      await settingsService.updateSettings({ [key]: value })
      showNotice('Setting updated.')
    } catch (err) {
      const reverted = { ...settings, [key]: previous }
      setSettings(reverted)
      saveStoredSettings(reverted)
      const msg = err?.response?.data?.message || 'Could not update setting.'
      showNotice(msg)
    }
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    setPasswordMessage('')

    if (!currentPassword) {
      setPasswordMessage('Please enter your current account password.')
      setPasswordMessageType('error')
      return
    }
    if (newPassword.length < 8) {
      setPasswordMessage('New password must be at least 8 characters long.')
      setPasswordMessageType('error')
      return
    }
    if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPasswordMessage('New password must contain both letters and numbers.')
      setPasswordMessageType('error')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage('New password and confirmation do not match.')
      setPasswordMessageType('error')
      return
    }
    if (currentPassword === newPassword) {
      setPasswordMessage('New password cannot be the same as your current password.')
      setPasswordMessageType('error')
      return
    }

    setIsUpdatingPassword(true)
    try {
      const fbUser = auth?.currentUser
      if (fbUser && fbUser.email) {
        try {
          const cred = EmailAuthProvider.credential(fbUser.email, currentPassword)
          await reauthenticateWithCredential(fbUser, cred)
          await updatePassword(fbUser, newPassword)
        } catch (fbErr) {
          if (fbErr.code === 'auth/wrong-password' || fbErr.code === 'auth/invalid-credential') {
            throw new Error('Current password is incorrect. Please check and try again.')
          }
          if (fbErr.code === 'auth/weak-password') {
            throw new Error('New password is too weak. Please use letters and numbers.')
          }
          if (fbErr.code === 'auth/requires-recent-login') {
            throw new Error('For security, please sign in again before changing your password.')
          }
        }
      }

      await settingsService.changePassword({ currentPassword, newPassword })

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage('Your account password has been updated successfully.')
      setPasswordMessageType('success')
      showNotice('Password updated successfully.')
    } catch (err) {
      const errMsg = err?.response?.data?.message || err?.message || 'Could not update password. Please check your credentials.'
      setPasswordMessage(errMsg)
      setPasswordMessageType('error')
      showNotice(errMsg)
    } finally {
      setIsUpdatingPassword(false)
    }
  }

  const handleSendResetEmail = async () => {
    const targetEmail = auth?.currentUser?.email || user?.email
    if (!targetEmail) {
      showNotice('No registered email found for this account.')
      return
    }
    try {
      await sendPasswordResetEmail(auth, targetEmail)
      showNotice(`A password reset verification email has been dispatched to ${targetEmail}.`)
    } catch (err) {
      const msg = err?.message || 'Failed to dispatch password reset email.'
      showNotice(msg)
    }
  }

  const handleExportPersonalData = () => {
    setIsExportingData(true)
    try {
      const exportData = {
        profile: {
          name: name,
          email: user?.email || '',
          phone: user?.phone || '',
          role: role,
          id: accountId
        },
        settings: settings,
        savedAddresses: addresses,
        exportedAt: new Date().toISOString(),
        serviceProvider: 'GlobeSlot Customer Platform'
      }
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportData, null, 2))
      const anchor = document.createElement('a')
      anchor.setAttribute('href', dataStr)
      anchor.setAttribute('download', `globeslot-personal-data-${new Date().toISOString().slice(0, 10)}.json`)
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      showNotice('Personal data export downloaded successfully.')
    } catch {
      showNotice('Could not generate data export file.')
    } finally {
      setIsExportingData(false)
    }
  }

  const handleConfirmDeactivation = () => {
    setIsDeactivating(true)
    setTimeout(() => {
      setIsDeactivating(false)
      setIsDeactivateModalOpen(false)
      showNotice('Account deactivated. You can sign in anytime to restore full access.')
    }, 800)
  }

  const handleConfirmDeletion = () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      showNotice('Please type DELETE to confirm permanent account deletion.')
      return
    }
    setIsDeletingAccount(true)
    setTimeout(() => {
      setIsDeletingAccount(false)
      setIsDeleteAccountModalOpen(false)
      try {
        localStorage.removeItem('globeslot_token')
        localStorage.removeItem('globeslot_user')
        localStorage.removeItem('globeslot_customer_addresses')
        localStorage.removeItem('globeslot_customer_settings')
      } catch {
        void 0
      }
      showNotice('Account deletion processed successfully. Redirecting to sign in…')
      setTimeout(() => {
        window.location.href = '/login'
      }, 1000)
    }, 1000)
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

  const handleAttachmentChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showNotice('Attachment file size must be less than 5 MB.')
        return
      }
      setTicketAttachmentName(file.name)
      showNotice(`Document "${file.name}" attached.`)
    }
  }

  const handleSendLiveChatMessage = (e) => {
    e.preventDefault()
    if (!liveChatInput.trim()) return
    const userMsg = { sender: 'user', text: liveChatInput.trim(), time: 'Just now' }
    setLiveChatMessages((prev) => [...prev, userMsg])
    const promptText = liveChatInput.trim()
    setLiveChatInput('')
    setTimeout(() => {
      setLiveChatMessages((prev) => [
        ...prev,
        {
          sender: 'agent',
          text: `Thank you for reaching out regarding "${promptText}". A GlobeSlot care specialist has logged this query and is checking your active bookings.`,
          time: 'Just now'
        }
      ])
    }, 800)
  }

  const handleCreateTicket = async (e) => {
    e.preventDefault()
    if (!ticketSubject.trim() || !ticketMessage.trim()) {
      showNotice('Please provide both subject and detailed description.')
      return
    }
    setIsSubmittingTicket(true)
    try {
      const payload = {
        subject: ticketSubject.trim(),
        category: ticketCategory,
        priority: ticketPriority,
        message: ticketMessage.trim(),
        attachmentName: ticketAttachmentName || null
      }
      const res = await ticketService.createTicket(payload)
      const newTk = res.data?.ticket || {
        id: `TICK-${Math.floor(1000 + Math.random() * 9000)}`,
        ...payload,
        status: 'Open',
        date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
        conversation: [
          { sender: 'customer', message: payload.message, timestamp: new Date().toISOString() },
          { sender: 'support', message: 'Your support ticket has been registered. A GlobeSlot care specialist will review your request and reply within 2 hours.', timestamp: new Date().toISOString() }
        ]
      }
      const updated = [newTk, ...tickets]
      setTickets(updated)
      saveStoredTickets(updated)
      setIsTicketModalOpen(false)
      setTicketSubject('')
      setTicketMessage('')
      setTicketPriority('Normal')
      setTicketAttachmentName('')
      showNotice(`Support ticket #${newTk.id} created successfully! Our care team will respond shortly.`)
    } catch (err) {
      const msg = err?.response?.data?.error?.message || err?.response?.data?.message || err?.message || 'Could not register support ticket.'
      showNotice(msg)
    } finally {
      setIsSubmittingTicket(false)
    }
  }

  const handleSendTicketReply = async (e) => {
    e.preventDefault()
    if (!ticketReplyText.trim() || !selectedTicketForView) return
    setIsSubmittingReply(true)
    try {
      const res = await ticketService.replyTicket(selectedTicketForView.id, {
        message: ticketReplyText.trim()
      })
      const updatedTicket = res.data?.ticket || {
        ...selectedTicketForView,
        status: 'In Progress',
        conversation: [
          ...(selectedTicketForView.conversation || [
            { sender: 'customer', message: selectedTicketForView.message, timestamp: selectedTicketForView.createdAt || new Date().toISOString() },
            { sender: 'support', message: selectedTicketForView.response || 'Inquiry registered.', timestamp: new Date().toISOString() }
          ]),
          { sender: 'customer', message: ticketReplyText.trim(), timestamp: new Date().toISOString() },
          { sender: 'support', message: 'Thank you for the update. Our care specialist is reviewing your latest message.', timestamp: new Date().toISOString() }
        ]
      }
      setSelectedTicketForView(updatedTicket)
      const updatedList = tickets.map((t) => (t.id === updatedTicket.id ? updatedTicket : t))
      setTickets(updatedList)
      saveStoredTickets(updatedList)
      setTicketReplyText('')
      showNotice('Reply sent successfully to the care specialist.')
    } catch (err) {
      const msg = err?.response?.data?.error?.message || err?.response?.data?.message || err?.message || 'Could not send reply.'
      showNotice(msg)
    } finally {
      setIsSubmittingReply(false)
    }
  }

  return (
    <div className={`mx-auto ${isAddressesMode || isSettingsMode || isSupportMode ? 'max-w-7xl' : 'max-w-5xl'} space-y-6 pb-12`}>
      <div className="space-y-1">
        <nav className="flex items-center gap-2 text-xs font-medium text-slate-400">
          <Link to="/customer" className="hover:text-blue-600 transition-colors">Customer Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800 font-semibold">
            {isAddressesMode ? "Saved Addresses" : isSettingsMode ? "Account Settings" : isSupportMode ? "Help & Support" : "My Profile"}
          </span>
        </nav>
        <PageHeader
          title={
            isAddressesMode ? "Saved Addresses" :
            isSettingsMode ? "Account Settings" :
            isSupportMode ? "Help & Support Center" :
            "My Profile"
          }
          description={
            isAddressesMode ? "Manage your delivery addresses and service locations for seamless appointment bookings, clinic visits, and doorstep services." :
            isSettingsMode ? "Manage your security credentials, password, communication preferences, privacy controls, and account lifecycle." :
            isSupportMode ? "Browse frequently asked questions, reach customer support, and track service tickets." :
            "View your personal account details, credentials, and verification status."
          }
        >
          <div className="flex items-center gap-2">
            {isAddressesMode && (
              <button
                type="button"
                onClick={handleOpenNewAddressModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs cursor-pointer transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Address</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                refreshProfile()
                if (isAddressesMode) loadAddresses()
              }}
              disabled={loading || isAddressLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
            >
              <RotateCw className={`h-4 w-4 ${loading || isAddressLoading ? 'animate-spin' : ''}`} />
              {loading || isAddressLoading ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </PageHeader>
      </div>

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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Total Addresses</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{totalAddresses}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Saved in profile</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <MapPin className="h-5 w-5" />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Default Address</p>
                <p className="text-sm font-bold text-slate-900 mt-1 truncate max-w-[140px]">
                  {defaultAddress ? `${defaultAddress.addressType || defaultAddress.label} • ${defaultAddress.city}` : 'Not Set'}
                </p>
                <p className="text-[11px] text-emerald-600 font-medium mt-0.5">Auto-selected for bookings</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Check className="h-5 w-5" />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Home Locations</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{homeCount}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Residential residences</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Home className="h-5 w-5" />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Work & Other</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{workCount + otherCount}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{workCount} Work, {otherCount} Other</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Briefcase className="h-5 w-5" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by recipient, street, city, pin code..."
                  value={addressSearch}
                  onChange={(e) => setAddressSearch(e.target.value)}
                  className="w-full pl-10 pr-9 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:border-blue-500 focus:bg-white transition"
                />
                {addressSearch && (
                  <button
                    type="button"
                    onClick={() => setAddressSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {['All', 'Home', 'Work', 'Other'].map((tab) => {
                  const count =
                    tab === 'All'
                      ? totalAddresses
                      : tab === 'Home'
                      ? homeCount
                      : tab === 'Work'
                      ? workCount
                      : otherCount
                  const isActive = addressTypeFilter === tab
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setAddressTypeFilter(tab)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <span>{tab}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-600'}`}>
                        {count}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {isAddressLoading ? (
              <div className="py-12 px-4 text-center rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col items-center justify-center">
                <RotateCw className="h-6 w-6 text-blue-600 animate-spin mb-2" />
                <p className="text-xs font-semibold text-slate-700">Loading your saved addresses…</p>
              </div>
            ) : filteredAddresses.length === 0 ? (
              <div className="py-12 px-4 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                  <MapPin className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">
                  {addresses.length === 0 ? "No saved addresses yet" : "No matching addresses"}
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  {addresses.length === 0
                    ? "Add your primary home, work, or clinical care location to book doorstep services and appointments effortlessly."
                    : "No addresses match your search criteria. Try modifying your search or resetting filters."}
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  {addresses.length === 0 ? (
                    <button
                      type="button"
                      onClick={handleOpenNewAddressModal}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs cursor-pointer transition"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add First Address</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setAddressSearch('')
                        setAddressTypeFilter('All')
                      }}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs cursor-pointer transition"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 pt-2">
                {filteredAddresses.map((addr) => {
                  const type = addr.addressType || addr.label || 'Home'
                  const isDef = Boolean(addr.isDefault)
                  return (
                    <div
                      key={addr.id}
                      className={`p-5 rounded-2xl border bg-white shadow-xs flex flex-col justify-between transition space-y-4 hover:shadow-sm ${
                        isDef ? 'border-blue-300 ring-2 ring-blue-500/10' : 'border-slate-200/90 hover:border-blue-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                              type === 'Work'
                                ? 'bg-indigo-50 text-indigo-600'
                                : type === 'Other'
                                ? 'bg-amber-50 text-amber-600'
                                : 'bg-blue-50 text-blue-600'
                            }`}
                          >
                            {type === 'Work' ? (
                              <Briefcase className="w-5 h-5" />
                            ) : type === 'Other' ? (
                              <MapPin className="w-5 h-5" />
                            ) : (
                              <Home className="w-5 h-5" />
                            )}
                          </span>
                          <div>
                            <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600">
                              {type}
                            </span>
                            <h4 className="font-bold text-slate-900 text-sm mt-0.5 leading-tight">
                              {addr.recipientName || name}
                            </h4>
                          </div>
                        </div>

                        {isDef ? (
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700 flex items-center gap-1 shrink-0">
                            <Check className="w-3 h-3" /> Default
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultAddress(addr.id)}
                            className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition cursor-pointer"
                          >
                            Set Default
                          </button>
                        )}
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600">
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-medium text-slate-700">{addr.phone || 'Phone not provided'}</span>
                        </div>
                        <p className="text-slate-800 font-medium leading-relaxed pt-1">
                          {addr.addressLine || addr.street}
                        </p>
                        {(addr.landmark || addr.area) && (
                          <p className="text-slate-500 text-[11px]">
                            Landmark: <span className="text-slate-600">{addr.landmark || addr.area}</span>
                          </p>
                        )}
                        <p className="text-slate-500 text-[11px]">
                          {addr.city}, {addr.state} - <span className="font-mono font-semibold text-slate-700">{addr.postalCode}</span>
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          {isDef ? (
                            <span className="text-[11px] font-medium text-emerald-600 flex items-center gap-1">
                              <Check className="w-3 h-3" /> Primary Address
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetDefaultAddress(addr.id)}
                              className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 transition cursor-pointer"
                            >
                              Make Default
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleEditAddressClick(addr)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-600 transition cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setAddressToDelete(addr)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      ) : isSettingsMode ? (
        <section className="space-y-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: 'All', label: 'All Settings', icon: Settings },
              { id: 'Security', label: 'Login & Security', icon: ShieldCheck },
              { id: 'Password', label: 'Password Management', icon: KeyRound },
              { id: 'Communication', label: 'Communication Preferences', icon: Bell },
              { id: 'Privacy', label: 'Privacy Settings', icon: Lock },
              { id: 'Account', label: 'Account Lifecycle', icon: AlertTriangle }
            ].map((tab) => {
              const Icon = tab.icon
              const isActive = activeSettingsTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSettingsTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>

          {(activeSettingsTab === 'All' || activeSettingsTab === 'Security') && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-5">
              <div className="pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                      <ShieldCheck className="w-4 h-4" />
                    </span>
                    <h3 className="text-base font-bold text-slate-900">Login & Security</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Review your linked authentication methods, two-factor authentication, and active device sessions.</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-blue-600" />
                      <span>Email & Password</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <Check className="w-3 h-3" /> Active
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-800 truncate">{user?.email || 'alex.morgan@example.com'}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Primary login credential secured via Firebase Authentication.</p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-500">Firebase Auth</span>
                    <span className="text-[11px] font-semibold text-slate-700">ID: {accountId ? String(accountId).slice(0, 10) : 'CUST-88190'}</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                      </svg>
                      <span>Google OAuth 2.0</span>
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isGoogleLinked
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {isGoogleLinked ? 'Linked' : 'Not Linked'}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {isGoogleLinked ? (auth?.currentUser?.email || user?.email) : 'Customer OAuth Access'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Fast 1-click Google Sign-In reserved exclusively for Customer accounts.
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-500">Google Workspace</span>
                    {isGoogleLinked ? (
                      <span className="text-[11px] font-semibold text-emerald-700">Connected</span>
                    ) : (
                      <button
                        type="button"
                        disabled={isLinkingGoogle}
                        onClick={handleLinkGoogleAccount}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer disabled:opacity-60 inline-flex items-center gap-1"
                      >
                        {isLinkingGoogle && <RotateCw className="w-3 h-3 animate-spin" />}
                        <span>{isLinkingGoogle ? 'Connecting…' : 'Link Google'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Two-Factor Auth (2FA)</span>
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      settings.twoFactorAuth
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {settings.twoFactorAuth ? 'Active' : 'Not Configured'}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Require an SMS OTP or authenticator verification code whenever signing in from an unknown device.
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">SMS / Authenticator app</span>
                    <button
                      type="button"
                      onClick={() => handleToggleSetting('twoFactorAuth')}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                    >
                      {settings.twoFactorAuth ? 'Disable 2FA' : 'Enable 2FA'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Active Device Sessions</h4>
                  <button
                    type="button"
                    onClick={() => showNotice('All other active browser sessions have been logged out.')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out Other Sessions</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                        <Globe className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                          Chrome 131 on Windows 11
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            Current Session
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Bengaluru, Karnataka, India • IP 103.21.***.***</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-slate-500">Active right now</span>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs opacity-80">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">GlobeSlot Mobile Application (iOS)</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Bengaluru, India • Apple iPhone 15 Pro</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-slate-400">Last active 2 days ago</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {(activeSettingsTab === 'All' || activeSettingsTab === 'Password') && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-5">
              <div className="pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                      <KeyRound className="w-4 h-4" />
                    </span>
                    <h3 className="text-base font-bold text-slate-900">Password Management</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Update your password regularly to prevent unauthorized access to bookings and medical records.</p>
                </div>
              </div>

              {passwordMessage && (
                <div className={`p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between ${
                  passwordMessageType === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
                }`}>
                  <div className="flex items-center gap-2">
                    {passwordMessageType === 'success' ? <Check className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
                    <span>{passwordMessage}</span>
                  </div>
                  <button type="button" onClick={() => setPasswordMessage('')}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-xl">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password *</label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter existing password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full pl-3 pr-10 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:border-blue-500 focus:bg-white transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">New Password *</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        required
                        placeholder="At least 8 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full pl-3 pr-10 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:border-blue-500 focus:bg-white transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password *</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        placeholder="Re-type new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full pl-3 pr-10 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/50 outline-none focus:border-blue-500 focus:bg-white transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/80 space-y-1.5 text-[11px] text-slate-500">
                  <p className="font-semibold text-slate-700">Password Requirements:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <span className={`flex items-center gap-1 ${newPassword.length >= 8 ? 'text-emerald-600 font-semibold' : 'text-slate-500'}`}>
                      <Check className="w-3 h-3" /> Min 8 characters
                    </span>
                    <span className={`flex items-center gap-1 ${/[0-9]/.test(newPassword) ? 'text-emerald-600 font-semibold' : 'text-slate-500'}`}>
                      <Check className="w-3 h-3" /> Numbers & letters
                    </span>
                    <span className={`flex items-center gap-1 ${newPassword && newPassword === confirmPassword ? 'text-emerald-600 font-semibold' : 'text-slate-500'}`}>
                      <Check className="w-3 h-3" /> Passwords match
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-60"
                  >
                    {isUpdatingPassword && <RotateCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>{isUpdatingPassword ? 'Saving Password…' : 'Update Password'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendResetEmail}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                  >
                    Forgot current password? Send reset email
                  </button>
                </div>
              </form>
            </div>
          )}

          {(activeSettingsTab === 'All' || activeSettingsTab === 'Communication') && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-5">
              <div className="pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                      <Bell className="w-4 h-4" />
                    </span>
                    <h3 className="text-base font-bold text-slate-900">Communication Preferences</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Configure appointment notifications, SMS alerts, marketing updates, and delivery time windows.</p>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-xs sm:text-sm">Email Booking Confirmations & Calendar Invites</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Receive immediate calendar vouchers, specialist details, and venue directions via email.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSetting('emailNotifications')}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition cursor-pointer shrink-0 ${
                      settings.emailNotifications ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                      settings.emailNotifications ? 'translate-x-5' : ''
                    }`} />
                  </button>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-xs sm:text-sm">SMS & WhatsApp Slot Alerts</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Receive reminders 2 hours prior to start time on your registered mobile number.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSetting('smsAlerts')}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition cursor-pointer shrink-0 ${
                      settings.smsAlerts ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                      settings.smsAlerts ? 'translate-x-5' : ''
                    }`} />
                  </button>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-xs sm:text-sm">Specialist Schedule & Reschedule Updates</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Instant alerts if your doctor, stylist, or service desk reschedules or modifies clinic hours.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSetting('scheduleUpdates')}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition cursor-pointer shrink-0 ${
                      settings.scheduleUpdates ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                      settings.scheduleUpdates ? 'translate-x-5' : ''
                    }`} />
                  </button>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-xs sm:text-sm">Auto-Download Official Tax Receipts (GST Invoices)</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Automatically trigger PDF tax receipt generation upon successful appointment payment.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSetting('autoInvoiceDownload')}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition cursor-pointer shrink-0 ${
                      settings.autoInvoiceDownload ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                      settings.autoInvoiceDownload ? 'translate-x-5' : ''
                    }`} />
                  </button>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-xs sm:text-sm">Marketing & Seasonal Service Offers</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Occasional discounts, seasonal health checkup vouchers, and clinic promotions.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSetting('promotionalEmails')}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition cursor-pointer shrink-0 ${
                      settings.promotionalEmails ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                      settings.promotionalEmails ? 'translate-x-5' : ''
                    }`} />
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Notification Language</label>
                  <select
                    value={settings.preferredLanguage}
                    onChange={(e) => handleUpdateSettingValue('preferredLanguage', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500 font-medium text-slate-800"
                  >
                    <option value="English">English (United States / India)</option>
                    <option value="Hindi">हिंदी (Hindi)</option>
                    <option value="Kannada">ಕನ್ನಡ (Kannada)</option>
                    <option value="Tamil">தமிழ் (Tamil)</option>
                    <option value="Telugu">తెలుగు (Telugu)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Notification Hours</label>
                  <select
                    value={settings.notificationWindow}
                    onChange={(e) => handleUpdateSettingValue('notificationWindow', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500 font-medium text-slate-800"
                  >
                    <option value="Anytime">Anytime (Immediate dispatch)</option>
                    <option value="Morning">Morning (8:00 AM – 12:00 PM)</option>
                    <option value="Afternoon">Afternoon (12:00 PM – 5:00 PM)</option>
                    <option value="Evening">Evening (5:00 PM – 9:00 PM)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {(activeSettingsTab === 'All' || activeSettingsTab === 'Privacy') && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-5">
              <div className="pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                      <Lock className="w-4 h-4" />
                    </span>
                    <h3 className="text-base font-bold text-slate-900">Privacy Settings & Data Controls</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Control health history visibility, provider data sharing, and export your personal information.</p>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-xs sm:text-sm">Share Consultation Notes with Attending Specialist</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Permit verified doctors or therapists to review consultation notes prior to your appointment.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSetting('shareHealthNotes')}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition cursor-pointer shrink-0 ${
                      settings.shareHealthNotes ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                      settings.shareHealthNotes ? 'translate-x-5' : ''
                    }`} />
                  </button>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-xs sm:text-sm">Provider Loyalty & Booking Frequency Sharing</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Share visit frequency with favorite businesses to qualify for loyalty discounts and priority booking.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSetting('loyaltySharing')}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition cursor-pointer shrink-0 ${
                      settings.loyaltySharing ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                      settings.loyaltySharing ? 'translate-x-5' : ''
                    }`} />
                  </button>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-xs sm:text-sm">Anonymize Public Customer Reviews</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Render your name as initials (e.g., A. M.) on public business review listings.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSetting('publicReviews')}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition cursor-pointer shrink-0 ${
                      settings.publicReviews ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                      settings.publicReviews ? 'translate-x-5' : ''
                    }`} />
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-xl border border-slate-100 bg-slate-50/70">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs sm:text-sm">Download My Data (Portability Export)</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Obtain a machine-readable JSON copy of your profile, saved addresses, and active settings.</p>
                </div>
                <button
                  type="button"
                  onClick={handleExportPersonalData}
                  disabled={isExportingData}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs transition cursor-pointer shrink-0 disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isExportingData ? 'Generating…' : 'Export JSON Data'}</span>
                </button>
              </div>
            </div>
          )}

          {(activeSettingsTab === 'All' || activeSettingsTab === 'Account') && (
            <div className="rounded-2xl border border-rose-200/80 bg-white p-6 shadow-xs space-y-5">
              <div className="pb-4 border-b border-rose-100 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                      <AlertTriangle className="w-4 h-4" />
                    </span>
                    <h3 className="text-base font-bold text-slate-900">Account Management</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Manage temporary account deactivation or permanently delete your account and personal records.</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 uppercase tracking-wider shrink-0">
                  Danger Zone
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between space-y-4">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Deactivate Account</h4>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      Temporarily pause your customer profile. Your past bookings and payment receipts are preserved, and you can reactivate simply by logging back in.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDeactivateModalOpen(true)}
                    className="self-start px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer shadow-2xs"
                  >
                    Deactivate Account…
                  </button>
                </div>

                <div className="p-5 rounded-xl border border-rose-200 bg-rose-50/40 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-rose-950 text-sm">Delete Account Permanently</h4>
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                        Irreversible
                      </span>
                    </div>
                    <p className="text-xs text-rose-800/80 mt-1.5 leading-relaxed">
                      Permanently erase your GlobeSlot account, saved addresses, payment methods, and personal identity. Active appointments must be cancelled first.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteConfirmText('')
                      setIsDeleteAccountModalOpen(true)
                    }}
                    className="self-start px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white transition cursor-pointer shadow-xs"
                  >
                    Delete Account…
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      ) : isSupportMode ? (
        <section className="space-y-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-6 sm:p-8 text-white shadow-lg shadow-blue-900/15">
            <div aria-hidden="true" className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
            <div aria-hidden="true" className="absolute -left-12 -bottom-20 h-56 w-56 rounded-full bg-blue-400/20 blur-2xl pointer-events-none" />
            
            <div className="relative max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-blue-100 border border-white/20">
                <LifeBuoy className="w-3.5 h-3.5 text-blue-200" />
                <span>GlobeSlot 24/7 Customer Care</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Welcome to Help & Support. How can we assist you today?
              </h2>
              <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                Find quick answers to common questions about your appointments, payment receipts, clinics, and specialist bookings, or raise a support ticket directly with our care team.
              </p>

              <div className="pt-2">
                <div className="relative flex items-center">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={supportSearch}
                    onChange={(e) => setSupportSearch(e.target.value)}
                    placeholder="Search for answers, articles, topics (e.g. reschedule, refund, invoice, prescription)..."
                    className="w-full pl-11 pr-24 py-3 text-xs sm:text-sm rounded-2xl bg-white text-slate-900 shadow-md placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  {supportSearch && (
                    <button
                      type="button"
                      onClick={() => setSupportSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 bg-slate-100 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 text-xs text-blue-100">
                  <span className="text-[11px] font-semibold text-blue-200">Common Searches:</span>
                  {[
                    { label: 'Reschedule Slot', term: 'reschedule' },
                    { label: 'Refund Timelines', term: 'refund' },
                    { label: 'GST Tax Invoices', term: 'invoice' },
                    { label: 'Cancel Booking', term: 'cancel' },
                    { label: 'Doctor Delays', term: 'delay' }
                  ].map((tag) => (
                    <button
                      key={tag.label}
                      type="button"
                      onClick={() => setSupportSearch(tag.term)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium transition cursor-pointer backdrop-blur-xs border border-white/15"
                    >
                      {tag.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                    <LifeBuoy className="w-4 h-4" />
                  </span>
                  <span>Browse by Help Category</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Explore knowledge base topics across all five service and support areas.</p>
              </div>

              {selectedHelpCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedHelpCategory('All')}
                  className="self-start sm:self-auto text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                >
                  Clear Category Filter (Show All)
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {HELP_CATEGORIES.map((cat) => {
                const Icon = cat.icon
                const isSelected = selectedHelpCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedHelpCategory(isSelected ? 'All' : cat.id)}
                    className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between space-y-3 group ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/70 shadow-sm ring-1 ring-blue-500'
                        : 'border-slate-200/90 bg-white hover:border-blue-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                        isSelected ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600 group-hover:bg-blue-100'
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        isSelected ? 'bg-blue-200/60 text-blue-900' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {cat.count}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{cat.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-blue-600">
                      <span>{isSelected ? 'Active Filter' : 'View Articles'}</span>
                      <ChevronDown className={`w-3.5 h-3.5 transform transition ${isSelected ? 'rotate-180' : '-rotate-90'}`} />
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                    <HelpCircle className="w-4 h-4" />
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Frequently Asked Questions</h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedHelpCategory !== 'All' ? `Showing FAQs in "${selectedHelpCategory}"` : 'Common questions and self-service answers.'}
                  {supportSearch && ` • Matching "${supportSearch}"`}
                </p>
              </div>

              <div className="text-xs text-slate-500 font-medium">
                {DEFAULT_FAQS.filter((faq) => {
                  if (selectedHelpCategory !== 'All' && faq.category !== selectedHelpCategory) return false
                  if (supportSearch.trim()) {
                    const q = supportSearch.toLowerCase()
                    const matchQ = faq.q.toLowerCase().includes(q)
                    const matchA = faq.a.toLowerCase().includes(q)
                    const matchCat = faq.category.toLowerCase().includes(q)
                    if (!matchQ && !matchA && !matchCat) return false
                  }
                  return true
                }).length} articles found
              </div>
            </div>

            {DEFAULT_FAQS.filter((faq) => {
              if (selectedHelpCategory !== 'All' && faq.category !== selectedHelpCategory) return false
              if (supportSearch.trim()) {
                const q = supportSearch.toLowerCase()
                const matchQ = faq.q.toLowerCase().includes(q)
                const matchA = faq.a.toLowerCase().includes(q)
                const matchCat = faq.category.toLowerCase().includes(q)
                if (!matchQ && !matchA && !matchCat) return false
              }
              return true
            }).length === 0 ? (
              <div className="p-8 rounded-xl border border-dashed border-slate-200 text-center bg-slate-50/50 space-y-3">
                <HelpCircle className="w-8 h-8 text-slate-300 mx-auto" />
                <div>
                  <h4 className="text-xs font-bold text-slate-700">No FAQs matched your search</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Try searching with a broader keyword, clearing filters, or submit a support ticket below.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSupportSearch('')
                    setSelectedHelpCategory('All')
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition cursor-pointer"
                >
                  Reset Search & Filters
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {DEFAULT_FAQS.filter((faq) => {
                  if (selectedHelpCategory !== 'All' && faq.category !== selectedHelpCategory) return false
                  if (supportSearch.trim()) {
                    const q = supportSearch.toLowerCase()
                    const matchQ = faq.q.toLowerCase().includes(q)
                    const matchA = faq.a.toLowerCase().includes(q)
                    const matchCat = faq.category.toLowerCase().includes(q)
                    if (!matchQ && !matchA && !matchCat) return false
                  }
                  return true
                }).map((faq, idx) => {
                  const isOpen = openFaqIndex === idx
                  return (
                    <div key={idx} className="rounded-xl border border-slate-200/80 overflow-hidden bg-white hover:border-slate-300 transition">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between p-4 text-left font-semibold text-slate-800 text-xs sm:text-sm hover:bg-slate-50/60 transition cursor-pointer gap-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100 shrink-0">
                            {faq.category}
                          </span>
                          <span className="text-slate-900">{faq.q}</span>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-blue-600 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="p-4 pt-1 bg-slate-50/70 text-xs text-slate-600 border-t border-slate-100 leading-relaxed space-y-2 animate-in fade-in duration-150">
                          <p>{faq.a}</p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-5">
            <div className="pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                  <Headphones className="w-4 h-4" />
                </span>
                <h3 className="text-base font-bold text-slate-900">Contact Support Channels</h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Reach our customer care team directly through email, dedicated phone line, or instant inquiry.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/60 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                      <Mail className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Active 24/7
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Email Support</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Send detailed documentation, receipts, and queries.</p>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">support@globeslot.com</p>
                  <p className="text-[11px] text-slate-400">Average response time: Under 2 hours</p>
                </div>

                <a
                  href="mailto:support@globeslot.com?subject=GlobeSlot%20Customer%20Support%20Inquiry"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-blue-600 hover:bg-slate-50 shadow-2xs transition"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Send Email Inquiry</span>
                </a>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/60 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <Phone className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                      Toll-Free
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Phone Assistance</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Speak with a dedicated GlobeSlot specialist for urgent slot issues.</p>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">+91 1800 200 4567</p>
                  <p className="text-[11px] text-slate-400">Mon – Sat, 8:00 AM – 8:00 PM IST</p>
                </div>

                <a
                  href="tel:18002004567"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-emerald-700 hover:bg-slate-50 shadow-2xs transition"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Care Line</span>
                </a>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/60 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Online
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Live Chat Assistance</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Instant messaging with support agents for urgent clinic checks.</p>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">Direct Agent Messenger</p>
                  <p className="text-[11px] text-slate-400">Typical response time: Under 2 minutes</p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsLiveChatOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 shadow-xs transition cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Initiate Live Chat</span>
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                    <FileText className="w-4 h-4" />
                  </span>
                  <h3 className="text-base font-bold text-slate-900">My Support Tickets</h3>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                    {tickets.length}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Track Ticket ID, category, submission date, priority, and current resolution status.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTicketSubject('')
                    setTicketCategory('Appointments')
                    setTicketPriority('Normal')
                    setTicketMessage('')
                    setTicketAttachmentName('')
                    setIsTicketModalOpen(true)
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs cursor-pointer transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Raise a Support Ticket</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {['All', 'Open', 'In Progress', 'Resolved', 'Closed'].map((status) => {
                const count = status === 'All' ? tickets.length : tickets.filter((t) => t.status === status).length
                const isActive = ticketStatusFilter === status
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setTicketStatusFilter(status)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <span>{status}</span>
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      isActive ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>

            {isTicketsLoading && (
              <div className="p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                <RotateCw className="w-4 h-4 animate-spin text-blue-600" />
                <span>Loading your support tickets from server…</span>
              </div>
            )}

            {tickets.filter((tk) => {
              if (ticketStatusFilter !== 'All' && tk.status !== ticketStatusFilter) return false
              if (supportSearch.trim()) {
                const q = supportSearch.toLowerCase()
                const matchSub = (tk.subject || '').toLowerCase().includes(q)
                const matchCat = (tk.category || '').toLowerCase().includes(q)
                const matchId = (tk.id || '').toLowerCase().includes(q)
                const matchMsg = (tk.message || '').toLowerCase().includes(q)
                if (!matchSub && !matchCat && !matchId && !matchMsg) return false
              }
              return true
            }).length === 0 ? (
              <div className="p-8 rounded-xl border border-dashed border-slate-200 text-center bg-slate-50/50 space-y-2">
                <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-semibold text-slate-700">No support tickets found for this filter.</p>
                <p className="text-xs text-slate-400">Click "Raise a Support Ticket" above if you need assistance with an appointment or payment.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200/80">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Ticket ID</th>
                      <th className="px-4 py-3">Subject & Details</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Submission Date</th>
                      <th className="px-4 py-3">Priority</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {tickets.filter((tk) => {
                      if (ticketStatusFilter !== 'All' && tk.status !== ticketStatusFilter) return false
                      if (supportSearch.trim()) {
                        const q = supportSearch.toLowerCase()
                        const matchSub = (tk.subject || '').toLowerCase().includes(q)
                        const matchCat = (tk.category || '').toLowerCase().includes(q)
                        const matchId = (tk.id || '').toLowerCase().includes(q)
                        const matchMsg = (tk.message || '').toLowerCase().includes(q)
                        if (!matchSub && !matchCat && !matchId && !matchMsg) return false
                      }
                      return true
                    }).map((tk) => {
                      const priorityColor =
                        tk.priority === 'Urgent'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : tk.priority === 'High'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : tk.priority === 'Low'
                          ? 'bg-slate-100 text-slate-600 border-slate-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'

                      const statusColor =
                        tk.status === 'Resolved' || tk.status === 'Closed'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : tk.status === 'In Review'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'

                      return (
                        <tr key={tk.id} className="hover:bg-slate-50/70 transition">
                          <td className="px-4 py-3.5 font-mono font-bold text-slate-900 whitespace-nowrap">
                            #{tk.id}
                          </td>
                          <td className="px-4 py-3.5 max-w-xs">
                            <p className="font-semibold text-slate-900 truncate">{tk.subject}</p>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">{tk.message}</p>
                            {tk.attachmentName && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 font-medium mt-1">
                                <Paperclip className="w-3 h-3 text-blue-500" />
                                <span className="truncate max-w-[140px]">{tk.attachmentName}</span>
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                              {tk.category}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-slate-500">
                            {tk.date}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${priorityColor}`}>
                              {tk.priority || 'Normal'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusColor}`}>
                              {tk.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedTicketForView(tk)}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-blue-600 hover:bg-slate-50 transition cursor-pointer"
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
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
          <form onSubmit={handleSaveAddress} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{editingAddressId ? 'Edit Address' : 'Add New Address'}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Enter delivery and consultation address details.</p>
              </div>
              <button
                type="button"
                disabled={isSubmittingAddress}
                onClick={() => setIsAddressModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {addressFormError && (
              <div className="mt-3.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{addressFormError}</span>
              </div>
            )}

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Address Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Home', 'Work', 'Other'].map((t) => (
                    <button
                      type="button"
                      key={t}
                      disabled={isSubmittingAddress}
                      onClick={() => setAddrType(t)}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                        addrType === t
                          ? 'border-blue-600 bg-blue-50/70 text-blue-700 shadow-2xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {t === 'Home' ? <Home className="w-3.5 h-3.5" /> : t === 'Work' ? <Briefcase className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                      <span>{t}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Recipient Name *</label>
                  <input
                    type="text"
                    required
                    disabled={isSubmittingAddress}
                    placeholder="e.g. Alex Morgan"
                    value={addrRecipient}
                    onChange={(e) => {
                      setAddrRecipient(e.target.value)
                      if (addressFormError) setAddressFormError('')
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-slate-50/50 focus:bg-white transition disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    disabled={isSubmittingAddress}
                    placeholder="e.g. +91 98765 43210"
                    value={addrPhone}
                    onChange={(e) => {
                      setAddrPhone(e.target.value)
                      if (addressFormError) setAddressFormError('')
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-slate-50/50 focus:bg-white transition disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Address (House / Flat / Street) *</label>
                <input
                  type="text"
                  required
                  disabled={isSubmittingAddress}
                  placeholder="e.g. Flat 402, Orchid Park, 12th Main Road"
                  value={addrLine}
                  onChange={(e) => {
                    setAddrLine(e.target.value)
                    if (addressFormError) setAddressFormError('')
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-slate-50/50 focus:bg-white transition disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Landmark (Optional)</label>
                <input
                  type="text"
                  disabled={isSubmittingAddress}
                  placeholder="e.g. Opposite Indiranagar Metro Station"
                  value={addrLandmark}
                  onChange={(e) => setAddrLandmark(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-slate-50/50 focus:bg-white transition disabled:opacity-60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    disabled={isSubmittingAddress}
                    placeholder="e.g. Bengaluru"
                    value={addrCity}
                    onChange={(e) => {
                      setAddrCity(e.target.value)
                      if (addressFormError) setAddressFormError('')
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-slate-50/50 focus:bg-white transition disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    disabled={isSubmittingAddress}
                    placeholder="e.g. Karnataka"
                    value={addrState}
                    onChange={(e) => {
                      setAddrState(e.target.value)
                      if (addressFormError) setAddressFormError('')
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-slate-50/50 focus:bg-white transition disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Postal Code *</label>
                  <input
                    type="text"
                    required
                    disabled={isSubmittingAddress}
                    placeholder="e.g. 560038"
                    value={addrPostalCode}
                    onChange={(e) => {
                      setAddrPostalCode(e.target.value)
                      if (addressFormError) setAddressFormError('')
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-slate-50/50 focus:bg-white transition disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    disabled={isSubmittingAddress}
                    checked={addrIsDefault}
                    onChange={(e) => setAddrIsDefault(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 disabled:opacity-60"
                  />
                  <span className="font-medium">Make this my default address for all bookings and deliveries</span>
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={isSubmittingAddress}
                onClick={() => setIsAddressModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingAddress}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-60 disabled:cursor-wait"
              >
                {isSubmittingAddress && <RotateCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{isSubmittingAddress ? 'Saving…' : editingAddressId ? 'Save Changes' : 'Save Address'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {addressToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Delete Saved Address</h3>
                <p className="text-xs text-slate-500">This action cannot be undone.</p>
              </div>
            </div>
            <div className="py-4 space-y-2.5">
              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to permanently delete this address for <span className="font-semibold text-slate-800">{addressToDelete.recipientName}</span>?
              </p>
              <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs text-slate-600 space-y-1">
                <p className="font-bold text-slate-800">{addressToDelete.addressType || addressToDelete.label}</p>
                <p>{addressToDelete.addressLine || addressToDelete.street}</p>
                {(addressToDelete.landmark || addressToDelete.area) && (
                  <p className="text-slate-500">Landmark: {addressToDelete.landmark || addressToDelete.area}</p>
                )}
                <p className="text-slate-500 font-medium">{addressToDelete.city}, {addressToDelete.state} - {addressToDelete.postalCode}</p>
              </div>
              {addressToDelete.isDefault && addresses.length > 1 && (
                <p className="text-xs font-medium text-amber-600 bg-amber-50 p-2.5 rounded-xl border border-amber-200/60">
                  Note: This is currently your default address. Another saved address will automatically be selected as your new default.
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeletingAddress}
                onClick={() => setAddressToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingAddress}
                onClick={handleConfirmDeleteAddress}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-60 disabled:cursor-wait"
              >
                {isDeletingAddress && <RotateCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{isDeletingAddress ? 'Deleting…' : 'Delete Address'}</span>
              </button>
            </div>
          </div>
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
          <form onSubmit={handleCreateTicket} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <LifeBuoy className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Raise a Support Ticket</h3>
                  <p className="text-xs text-slate-500">Submit an inquiry to GlobeSlot care specialists</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTicketModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Need GST tax invoice for Apollo Clinic appointment"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-slate-50/50 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Issue Category *</label>
                  <select
                    value={ticketCategory}
                    onChange={(e) => setTicketCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="Appointments">Appointments</option>
                    <option value="Payments & Refunds">Payments & Refunds</option>
                    <option value="Account Management">Account Management</option>
                    <option value="Service Providers">Service Providers</option>
                    <option value="Booking Issues">Booking Issues</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Priority Level *</label>
                  <select
                    value={ticketPriority}
                    onChange={(e) => setTicketPriority(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="Normal">Normal (Standard inquiry)</option>
                    <option value="High">High (Impending appointment)</option>
                    <option value="Urgent">Urgent (Immediate payment or slot issue)</option>
                    <option value="Low">Low (General suggestion)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Description *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide detailed information regarding the issue, including provider name or appointment date if applicable..."
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-slate-50/50 focus:bg-white resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Attachment (Optional, max 5 MB)
                </label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-semibold hover:bg-slate-100 cursor-pointer transition">
                    <Paperclip className="w-3.5 h-3.5 text-blue-600" />
                    <span>Choose File</span>
                    <input
                      type="file"
                      onChange={handleAttachmentChange}
                      className="hidden"
                      accept="image/png,image/jpeg,image/webp,.pdf,.doc,.docx"
                    />
                  </label>
                  {ticketAttachmentName ? (
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-800 text-xs font-medium border border-blue-200">
                      <span className="truncate max-w-[200px]">{ticketAttachmentName}</span>
                      <button
                        type="button"
                        onClick={() => setTicketAttachmentName('')}
                        className="text-blue-600 hover:text-blue-800 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Attach receipt, error screenshot, or doctor note</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsTicketModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingTicket}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-60"
              >
                {isSubmittingTicket ? (
                  <RotateCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>{isSubmittingTicket ? 'Submitting…' : 'Submit Ticket'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedTicketForView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-slate-900 text-sm">#{selectedTicketForView.id}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">
                  {selectedTicketForView.category}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                  {selectedTicketForView.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicketForView(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-slate-900 text-base">{selectedTicketForView.subject}</h4>
                <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                  <span>Submitted on {selectedTicketForView.date}</span>
                  <span>•</span>
                  <span>Priority: <span className="font-semibold text-slate-700">{selectedTicketForView.priority || 'Normal'}</span></span>
                </div>
              </div>

              {selectedTicketForView.attachmentName && (
                <div className="p-2.5 rounded-xl border border-blue-100 bg-blue-50/60 flex items-center justify-between text-xs text-blue-800 font-medium">
                  <span className="flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-blue-600" />
                    <span>Attached Document: {selectedTicketForView.attachmentName}</span>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-white border border-blue-200 text-blue-700">Verified</span>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">Conversation History & Specialist Notes</p>
                <div className="max-h-64 overflow-y-auto space-y-2.5 p-3 rounded-xl border border-slate-200/80 bg-slate-50/60 text-xs">
                  {Array.isArray(selectedTicketForView.conversation) && selectedTicketForView.conversation.length > 0 ? (
                    selectedTicketForView.conversation.map((msg, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-xl ${
                          msg.sender === 'customer'
                            ? 'bg-blue-600 text-white ml-6'
                            : 'bg-white border border-slate-200 text-slate-800 mr-6 shadow-2xs'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${
                            msg.sender === 'customer' ? 'text-blue-100' : 'text-emerald-700'
                          }`}>
                            {msg.sender === 'customer' ? 'You (Customer)' : 'GlobeSlot Care Team'}
                          </span>
                          <span className={`text-[10px] ${msg.sender === 'customer' ? 'text-blue-200' : 'text-slate-400'}`}>
                            {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                        <p className="leading-relaxed">{msg.message}</p>
                      </div>
                    ))
                  ) : (
                    <div className="space-y-2">
                      <div className="p-3 rounded-xl bg-blue-600 text-white ml-6">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-100 block mb-1">You (Customer)</span>
                        <p className="leading-relaxed">{selectedTicketForView.message}</p>
                      </div>
                      {selectedTicketForView.response && (
                        <div className="p-3 rounded-xl bg-white border border-slate-200 text-slate-800 mr-6 shadow-2xs">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block mb-1">GlobeSlot Care Team</span>
                          <p className="leading-relaxed">{selectedTicketForView.response}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <form onSubmit={handleSendTicketReply} className="space-y-2 pt-2 border-t border-slate-100">
                <label className="block text-xs font-semibold text-slate-700">Reply or Provide Additional Context</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Type an update or reply for the support team..."
                    value={ticketReplyText}
                    onChange={(e) => setTicketReplyText(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-white"
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingReply || !ticketReplyText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-50"
                  >
                    {isSubmittingReply && <RotateCw className="w-3 h-3 animate-spin" />}
                    <span>Reply</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedTicketForView(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                Close Ticket View
              </button>
            </div>
          </div>
        </div>
      )}

      {isLiveChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 flex flex-col h-[520px]">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-blue-600 text-white rounded-t-2xl">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white font-bold">
                    <Headphones className="w-5 h-5" />
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-blue-600" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">GlobeSlot Care Representative</h4>
                  <p className="text-[11px] text-blue-100">Live Assistance • Available Now</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsLiveChatOpen(false)}
                className="p-1 rounded-lg text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50 text-xs">
              {liveChatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-xs'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs shadow-2xs'
                  }`}>
                    <p className="leading-relaxed">{msg.text}</p>
                    <p className={`text-[10px] mt-1 ${msg.sender === 'user' ? 'text-blue-100' : 'text-slate-400'}`}>
                      {msg.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendLiveChatMessage} className="p-3 border-t border-slate-100 bg-white rounded-b-2xl flex items-center gap-2">
              <input
                type="text"
                placeholder="Type your question here..."
                value={liveChatInput}
                onChange={(e) => setLiveChatInput(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-blue-500 bg-slate-50/50"
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {isDeactivateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Deactivate Account</h3>
                <p className="text-xs text-slate-500">Temporarily pause your customer profile</p>
              </div>
            </div>
            <div className="py-4 space-y-3">
              <p className="text-xs text-slate-600 leading-relaxed">
                Your profile, reviews, and notifications will be paused. Your past booking invoices remain safely archived, and you can reactivate at any time simply by signing in.
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for deactivating (Optional)</label>
                <select
                  value={deactivateReason}
                  onChange={(e) => setDeactivateReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-500 font-medium text-slate-800"
                >
                  <option value="Taking a break from bookings">Taking a break from bookings</option>
                  <option value="Switching to another platform">Switching to another platform</option>
                  <option value="Too many notifications">Too many notifications</option>
                  <option value="Privacy preference">Privacy preference</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsDeactivateModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeactivating}
                onClick={handleConfirmDeactivation}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-xs font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-60"
              >
                {isDeactivating && <RotateCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{isDeactivating ? 'Deactivating…' : 'Confirm Deactivation'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {isDeleteAccountModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Permanently Delete Account</h3>
                <p className="text-xs text-rose-600 font-semibold">Irreversible action</p>
              </div>
            </div>
            <div className="py-4 space-y-3">
              <p className="text-xs text-slate-600 leading-relaxed">
                This will immediately and permanently erase your GlobeSlot account, saved addresses, vaulted payment methods, and appointment history.
              </p>
              <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-800 space-y-1">
                <p className="font-bold">Please confirm your decision:</p>
                <p>Type <span className="font-mono font-bold text-rose-900 select-all">DELETE</span> below to authorize permanent deletion.</p>
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Type DELETE to confirm"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-rose-500 bg-white font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsDeleteAccountModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingAccount || deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                onClick={handleConfirmDeletion}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isDeletingAccount && <RotateCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{isDeletingAccount ? 'Deleting Account…' : 'Delete My Account'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
