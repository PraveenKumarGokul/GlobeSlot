import { useCallback, useEffect, useState } from 'react'
import {
  MapPin,
  Plus,
  RotateCw,
  Search,
  Check,
  Home,
  Briefcase,
  AlertTriangle
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import authService, { addressService } from '../../../services/authService.js'
import CustomerModal from '../components/CustomerModal.jsx'
import CustomerAlertBanner from '../components/CustomerAlertBanner.jsx'
import CustomerEmptyState from '../components/CustomerEmptyState.jsx'
import CustomerLoadingState from '../components/CustomerLoadingState.jsx'
import AddressCard from '../components/AddressCard.jsx'

function readSavedUser() {
  try {
    const raw = localStorage.getItem('globeslot_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveStoredAddresses(list) {
  try {
    localStorage.setItem('globeslot_customer_addresses', JSON.stringify(list))
    const def = list.find((a) => a.isDefault) || list[0] || null
    if (def) localStorage.setItem('globeslot_default_address', JSON.stringify(def))
    else localStorage.removeItem('globeslot_default_address')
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
  const [addresses, setAddresses] = useState([])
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
      if (!Array.isArray(list)) throw new Error('The address service returned an invalid response.')
      setAddresses(list)
      saveStoredAddresses(list)
    } catch {
      setAddresses([])
      saveStoredAddresses([])
      showNotice('Saved addresses could not be loaded from the server.')
    } finally {
      setIsAddressLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(loadAddresses)
  }, [loadAddresses])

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
    setAddrCity('')
    setAddrState('')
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
      const response = editingAddressId
        ? await addressService.updateAddress(editingAddressId, payload)
        : await addressService.addAddress(payload)
      const updatedList = response.data?.addresses
      if (!Array.isArray(updatedList)) throw new Error('The address service returned an invalid response.')

      setAddresses(updatedList)
      saveStoredAddresses(updatedList)
      showNotice(editingAddressId ? 'Address updated successfully.' : 'New address saved successfully.')
      setIsAddressModalOpen(false)
      setEditingAddressId(null)
    } catch (err) {
      setAddressFormError(err.response?.data?.error?.message || err.message || 'Failed to save address. Please try again.')
    } finally {
      setIsSubmittingAddress(false)
    }
  }

  const handleConfirmDeleteAddress = async () => {
    if (!addressToDelete) return
    setIsDeletingAddress(true)
    try {
      const response = await addressService.deleteAddress(addressToDelete.id)
      const updatedList = response.data?.addresses
      if (!Array.isArray(updatedList)) throw new Error('The address service returned an invalid response.')

      setAddresses(updatedList)
      saveStoredAddresses(updatedList)
      setAddressToDelete(null)
      showNotice('Address deleted successfully.')
    } catch (err) {
      showNotice(err.response?.data?.error?.message || 'Failed to delete address. Please try again.')
    } finally {
      setIsDeletingAddress(false)
    }
  }

  const handleSetDefaultAddress = async (id) => {
    try {
      const response = await addressService.setDefaultAddress(id)
      const updatedList = response.data?.addresses
      if (!Array.isArray(updatedList)) throw new Error('The address service returned an invalid response.')

      setAddresses(updatedList)
      saveStoredAddresses(updatedList)
      showNotice('Default address updated.')
    } catch (err) {
      showNotice(err.response?.data?.error?.message || 'Could not update the default address. Please try again.')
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
    <div className="customer-addresses mx-auto max-w-7xl space-y-6 pb-12">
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
        <CustomerAlertBanner
          type="info"
          message={notice}
          onDismiss={() => setNotice('')}
        />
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
            <CustomerLoadingState
              title="Loading your saved addresses…"
              subtitle="Fetching your clinical and service locations."
            />
          ) : filteredAddresses.length === 0 ? (
            <CustomerEmptyState
              icon={MapPin}
              title={addresses.length === 0 ? "No saved addresses yet" : "No matching addresses"}
              description={
                addresses.length === 0
                  ? "Add your primary home, work, or clinical care location to book doorstep services and appointments effortlessly."
                  : "No addresses match your search criteria. Try modifying your search or resetting filters."
              }
              actionLabel={addresses.length === 0 ? "Add First Address" : "Reset Filters"}
              onAction={
                addresses.length === 0
                  ? handleOpenNewAddressModal
                  : () => {
                      setAddressSearch('')
                      setAddressTypeFilter('All')
                    }
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 pt-2">
              {filteredAddresses.map((addr) => (
                <AddressCard
                  key={addr.id}
                  addr={addr}
                  userName={displayName(user)}
                  onSetDefault={handleSetDefaultAddress}
                  onEdit={handleEditAddressClick}
                  onDelete={setAddressToDelete}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {isAddressModalOpen && (
        <CustomerModal
          isOpen={isAddressModalOpen}
          onClose={() => !isSubmittingAddress && setIsAddressModalOpen(false)}
          title={editingAddressId ? 'Edit Address' : 'Add New Address'}
          subtitle="Delivery and clinical service location"
          maxWidth="max-w-lg"
        >
          <form onSubmit={handleSaveAddress}>
            {addressFormError && (
              <div className="mb-3.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{addressFormError}</span>
              </div>
            )}

            <div className="space-y-3.5">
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
        </CustomerModal>
      )}

      {addressToDelete && (
        <CustomerModal
          isOpen={Boolean(addressToDelete)}
          onClose={() => !isDeletingAddress && setAddressToDelete(null)}
          title="Delete Saved Address"
          subtitle="This action cannot be undone."
          icon={AlertTriangle}
          iconClassName="text-rose-600"
          maxWidth="max-w-md"
          footer={
            <>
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
            </>
          }
        >
          <div className="space-y-2.5">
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
        </CustomerModal>
      )}
    </div>
  )
}
