import { useCallback, useEffect, useState } from 'react'
import {
  MapPin,
  Plus,
  RotateCw,
  Search,
  Check,
  Home,
  Briefcase,
  Phone,
  Edit3,
  Trash2,
  X,
  AlertTriangle
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import authService, { addressService } from '../../../services/authService.js'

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

function displayName(user) {
  return user?.name || user?.fullName || user?.displayName || ''
}

export default function AddressesPage() {
  const [user, setUser] = useState(readSavedUser)
  const [addresses, setAddresses] = useState(getStoredAddresses)
  const [notice, setNotice] = useState('')
  const [isAddressLoading, setIsAddressLoading] = useState(false)
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)
  const [editingAddressId, setEditingAddressId] = useState(null)
  const [addressToDelete, setAddressToDelete] = useState(null)
  const [isDeletingAddress, setIsDeletingAddress] = useState(false)
  const [isSubmittingAddress, setIsSubmittingAddress] = useState(false)
  const [addressFormError, setAddressFormError] = useState('')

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

  const showNotice = (msg) => {
    setNotice(msg)
    setTimeout(() => setNotice(''), 4000)
  }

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
    let active = true
    const init = async () => {
      try {
        const response = await addressService.getAddresses()
        const list = response.data?.addresses
        if (!active) return
        if (Array.isArray(list) && list.length > 0) {
          setAddresses(list)
          saveStoredAddresses(list)
        }
      } catch {
        void 0
      }
    }
    init()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await authService.me()
        const current = res.data?.user || res.data
        if (current && typeof current === 'object') {
          setUser(current)
        }
      } catch {
        void 0
      }
    }
    fetchUser()
  }, [])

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

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      <div className="space-y-1">
        <PageHeader
          title="Saved Addresses"
          description="Manage your delivery addresses and service locations for seamless appointment bookings, clinic visits, and doorstep services."
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenNewAddressModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-xs cursor-pointer transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Address</span>
            </button>
            <button
              type="button"
              onClick={loadAddresses}
              disabled={isAddressLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-blue-200 hover:bg-blue-50/60 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
            >
              <RotateCw className={`h-4 w-4 ${isAddressLoading ? 'animate-spin' : ''}`} />
              {isAddressLoading ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </PageHeader>
      </div>

      {notice && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-medium text-blue-900 flex items-center justify-between">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-blue-700 hover:text-blue-900 ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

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
              <p className="text-sm font-bold text-slate-900 mt-1 truncate max-w-35">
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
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
                            {addr.recipientName || displayName(user)}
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

      {isAddressModalOpen && (
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <form onSubmit={handleSaveAddress} className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{editingAddressId ? 'Edit Address' : 'Add New Address'}</h3>
                <p className="text-xs text-slate-500">Delivery and clinical service location</p>
              </div>
              <button
                type="button"
                disabled={isSubmittingAddress}
                onClick={() => setIsAddressModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 disabled:opacity-50 cursor-pointer"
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
        <div className="modal-backdrop-active fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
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
    </div>
  )
}
