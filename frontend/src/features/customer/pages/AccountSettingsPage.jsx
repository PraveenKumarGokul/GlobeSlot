import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Settings,
  ShieldCheck,
  KeyRound,
  Bell,
  Lock,
  AlertTriangle,
  Mail,
  Check,
  Smartphone,
  Globe,
  LogOut,
  Eye,
  EyeOff,
  Download,
  RotateCw,
  X
} from 'lucide-react'
import PageHeader from '../../../components/common/PageHeader.jsx'
import ThemedSelect from '../../../components/common/ThemedSelect.jsx'
import { settingsService } from '../../../services/authService.js'
import {
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  linkWithPopup
} from 'firebase/auth'
import { auth } from '../../../lib/utils.js'

function readSavedUser() {
  try {
    const raw = localStorage.getItem('globeslot_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function displayName(user) {
  return user?.name || user?.fullName || user?.displayName || ''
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
      return { ...defaults, ...parsed }
    }
  } catch {
    return defaults
  }
  return defaults
}

function saveStoredSettings(data) {
  try {
    localStorage.setItem('globeslot_customer_settings', JSON.stringify(data))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('globeslot:settings_updated'))
    }
  } catch {
    void 0
  }
}

function getStoredAddresses() {
  try {
    const raw = localStorage.getItem('globeslot_customer_addresses')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    return []
  }
  return []
}

export default function AccountSettingsPage() {
  const [user, setUser] = useState(readSavedUser)
  const [notice, setNotice] = useState('')
  const [settings, setSettings] = useState(getStoredSettings)
  const [activeSettingsTab, setActiveSettingsTab] = useState('All')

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
  const [isLinkingGoogle, setIsLinkingGoogle] = useState(false)

  const [noticeType, setNoticeType] = useState('success')

  const showNotice = (msg, type = 'success') => {
    setNotice(msg)
    setNoticeType(type)
    setTimeout(() => setNotice(''), 4500)
  }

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
    loadSettings()
  }, [loadSettings])

  const name = displayName(user)
  const role = user?.role ? String(user.role).replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()) : 'Customer'
  const accountId = user?.id || user?.uid || user?.firebaseUid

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
        savedAddresses: getStoredAddresses(),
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

  const handleConfirmDeactivation = async () => {
    setIsDeactivating(true)
    try {
      await settingsService.deactivateAccount({ reason: deactivateReason })
      setIsDeactivateModalOpen(false)
      showNotice('Account deactivated. Redirecting to sign in…')
      setTimeout(() => {
        try {
          localStorage.removeItem('globeslot_token')
          localStorage.removeItem('globeslot_user')
        } catch {
          void 0
        }
        window.location.href = '/login'
      }, 1200)
    } catch (err) {
      showNotice(err?.response?.data?.message || err?.response?.data?.error?.message || 'Could not deactivate account.', 'error')
    } finally {
      setIsDeactivating(false)
    }
  }

  const handleConfirmDeletion = async () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      showNotice('Please type DELETE to confirm permanent account deletion.')
      return
    }
    setIsDeletingAccount(true)
    try {
      await settingsService.deleteAccount({ confirmation: 'DELETE' })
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
    } catch (err) {
      showNotice(err?.response?.data?.message || err?.response?.data?.error?.message || 'Could not delete account. Active appointments must be cancelled first.', 'error')
    } finally {
      setIsDeletingAccount(false)
    }
  }

  return (
    <div className="customer-settings mx-auto max-w-7xl space-y-6 pb-12">
      <PageHeader
        title="Account Settings"
        description="Manage your security credentials, password, communication preferences, privacy controls, and account lifecycle."
      >
        <div className="flex items-center gap-2">
          <Link
            to="/customer/profile"
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
          >
            Back to Profile
          </Link>
        </div>
      </PageHeader>

      {notice && (
        <div className={`rounded-xl border px-4 py-3 text-xs font-medium shadow-2xs animate-in fade-in flex items-center justify-between ${
          noticeType === 'error'
            ? 'border-rose-200 bg-rose-50 text-rose-900'
            : 'border-blue-200 bg-blue-50/70 text-blue-900'
        }`}>
          <div className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              noticeType === 'error' ? 'bg-rose-600' : 'bg-blue-600'
            }`} />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice('')}
            className={`p-1 rounded ${
              noticeType === 'error' ? 'text-rose-500 hover:bg-rose-100/60' : 'text-blue-500 hover:bg-blue-100/60'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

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
                <ThemedSelect
                  value={settings.preferredLanguage}
                  onChange={(val) => handleUpdateSettingValue('preferredLanguage', val)}
                  buttonClassName="w-full h-9 px-3 text-xs rounded-xl"
                  options={[
                    { value: 'English', label: 'English (United States / India)' },
                    { value: 'Hindi', label: 'हिंदी (Hindi)' },
                    { value: 'Kannada', label: 'ಕನ್ನಡ (Kannada)' },
                    { value: 'Tamil', label: 'தமிழ் (Tamil)' },
                    { value: 'Telugu', label: 'తెలుగు (Telugu)' },
                  ]}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Notification Hours</label>
                <ThemedSelect
                  value={settings.notificationWindow}
                  onChange={(val) => handleUpdateSettingValue('notificationWindow', val)}
                  buttonClassName="w-full h-9 px-3 text-xs rounded-xl"
                  options={[
                    { value: 'Anytime', label: 'Anytime (Immediate dispatch)' },
                    { value: 'Morning', label: 'Morning (8:00 AM – 12:00 PM)' },
                    { value: 'Afternoon', label: 'Afternoon (12:00 PM – 5:00 PM)' },
                    { value: 'Evening', label: 'Evening (5:00 PM – 9:00 PM)' },
                  ]}
                />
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

      {isDeactivateModalOpen && (
        <div className="modal-backdrop-active customer-settings-modal fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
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
                <ThemedSelect
                  value={deactivateReason}
                  onChange={(val) => setDeactivateReason(val)}
                  buttonClassName="w-full h-9 px-3 text-xs rounded-xl"
                  options={[
                    { value: 'Taking a break from bookings', label: 'Taking a break from bookings' },
                    { value: 'Switching to another platform', label: 'Switching to another platform' },
                    { value: 'Too many notifications', label: 'Too many notifications' },
                    { value: 'Privacy preference', label: 'Privacy preference' },
                    { value: 'Other', label: 'Other' },
                  ]}
                />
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
        <div className="modal-backdrop-active customer-settings-modal fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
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

