'use client'

import FormError from '@/components/FormError'
import TimezoneSelect from '@/components/TimezoneSelect'
import { formError } from '@/services/form-error'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTheme } from '@/context/ThemeContext'
import {
  Moon,
  Sun,
  User,
  Bell,
  Shield,
  AlertTriangle,
  Key,
  Mail,
  Upload,
  Download,
  LogOut,
  Settings as SettingsIcon,
  Check,
} from 'lucide-react'
import PasswordRequirementsChecklist from '@/components/PasswordRequirementsChecklist'
import { motion, AnimatePresence } from 'framer-motion'
import Modal from '@/components/Modal'
import Link from 'next/link'
import OtpInput from '@/components/OtpInput'
import ReportExport from '@/components/ReportExport'
import BrowserPushSettings from '@/components/BrowserPushSettings'
import { useSendTestNotification } from '@/hooks/useNotifications'
import {
  useProfile,
  useUpdateProfileMutation,
  usePreferences,
  useUpdatePreferencesMutation,
} from '@/hooks/useUser'
import { userService } from '@/services/user-service'
import { authService } from '@/services/auth-service'
import { setAccessToken } from '@/services/api-client'

const ROLES = [
  'Founder',
  'CEO',
  'Student Founder',
  'Entrepreneur',
  'Freelancer',
  'Manager',
  'Product Manager',
  'Developer',
  'Designer',
  'Marketing Lead',
  'Sales Leader',
  'Consultant',
  'Creator',
  'Investor',
  'Other',
]

type SettingsTab = 'profile' | 'notifications' | 'security' | 'export'

export default function SettingsPage() {
  const { theme, toggle } = useTheme()
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialTab = searchParams.get('tab')

  const [activeTab, setActiveTab] = useState<SettingsTab>(
    initialTab === 'notifications' || initialTab === 'security' || initialTab === 'export' ? initialTab : 'profile'
  )
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteInput, setDeleteInput] = useState('')
  const [toast, setToast] = useState(false)
  const [toastMsg, setToastMsg] = useState('Settings saved successfully!')

  const profileQuery = useProfile()
  const updateProfileMutation = useUpdateProfileMutation()
  const preferencesQuery = usePreferences()
  const updatePreferencesMutation = useUpdatePreferencesMutation()
  const sendTestNotification = useSendTestNotification()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [timezone, setTimezone] = useState('')
  const [profileError, setProfileError] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [role, setRole] = useState('')
  const [avatar, setAvatar] = useState<string | null>(null)

  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [newEmail, setNewEmail] = useState('')
  const [emailOtp, setEmailOtp] = useState('')
  const [emailStage, setEmailStage] = useState<'request' | 'verify'>('request')

  const [passwordModalOpen, setPasswordModalOpen] = useState(false)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passOtp, setPassOtp] = useState('')
  const [passStage, setPassStage] = useState<'request' | 'verify'>('request')
  const [isPasswordValid, setIsPasswordValid] = useState(false)

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (profileQuery.data) {
      setName(profileQuery.data.name || '')
      setEmail(profileQuery.data.email || '')
      setTimezone(profileQuery.data.timezone || 'UTC')
      setMobileNumber(profileQuery.data.mobileNumber || '')
      setRole((profileQuery.data as any).role || '')
      setAvatar(localStorage.getItem(`avatar_${profileQuery.data.id}`))
    }
  }, [profileQuery.data])

  const showToast = (msg?: string) => {
    if (msg) setToastMsg(msg)
    setToast(true)
    setTimeout(() => setToast(false), 3000)
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileError('')
    try {
      await updateProfileMutation.mutateAsync({ name: name.trim(), timezone, mobileNumber: mobileNumber.trim(), role: role.trim() })
      showToast('Profile settings saved successfully!')
    } catch (err) {
      setProfileError(formError(err, 'Could not save your profile. Your changes are still here. Try again.'))
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !profileQuery.data) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const base64String = reader.result as string
      localStorage.setItem(`avatar_${profileQuery.data.id}`, base64String)
      setAvatar(base64String)
      window.dispatchEvent(new Event('storage'))
      showToast('Profile picture uploaded successfully!')
    }
    reader.readAsDataURL(file)
  }

  const handleTogglePreference = async (
    key: 'reminderEnabled' | 'notificationEnabled' | 'aiEnabled',
    currentValue: boolean
  ) => {
    try {
      await updatePreferencesMutation.mutateAsync({ [key]: !currentValue })
      showToast('Notification preference updated!')
    } catch {
      showToast('Could not save the notification preference.')
    }
  }

  const handleThemeChange = async (newTheme: 'light' | 'dark') => {
    try {
      if (theme !== newTheme) {
        toggle()
      }
      await updatePreferencesMutation.mutateAsync({ theme: newTheme })
      showToast(`Switched theme to ${newTheme}!`)
    } catch (err) {
      console.error(err)
    }
  }

  const handleRequestEmailChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')
    try {
      await userService.changeEmailRequest(newEmail)
      setEmailStage('verify')
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to request email change')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyEmailChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')
    try {
      await userService.verifyChangeEmail(newEmail, emailOtp)
      setEmail(newEmail)
      setEmailModalOpen(false)
      showToast('Email address changed successfully!')
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  const handleRequestPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match')
      return
    }
    setLoading(true)
    setErrorMsg('')
    try {
      await userService.changePassword({ oldPassword, newPassword })
      setPassStage('verify')
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')
    try {
      await userService.verifyChangePassword(passOtp)
      setPasswordModalOpen(false)
      showToast('Password updated. Logging out...')

      setAccessToken(null)
      localStorage.clear()
      sessionStorage.clear()

      setTimeout(() => {
        router.push('/login?message=changed')
      }, 1500)
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  const getInitials = (fullName: string) => {
    if (!fullName) return 'ZN'
    const parts = fullName.split(' ')
    return parts
      .map((p) => p[0])
      .join('')
      .substring(0, 2)
      .toUpperCase()
  }

  const isProfileLoading = profileQuery.isLoading || preferencesQuery.isLoading

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      {/* Header Banner */}
      <div className="zn-app-card zn-page-masthead p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 w-48 h-48 rounded-full bg-[#2563d9]/14 blur-3xl"
        />
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563d9] to-[#36d7ff] text-white flex items-center justify-center shadow-md shrink-0">
            <SettingsIcon size={22} />
          </div>
          <div>
            <h1
              className="zn-app-heading font-bold text-[#12233b] dark:text-[#f4f9ff] leading-tight"
              style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)' }}
            >
              Settings
            </h1>
            <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
              Manage your profile, notifications, security, and workspace preferences.
            </p>
          </div>
        </div>
      </div>

      <Link href="/workspace-tools" className="zn-app-card block p-4 text-sm font-semibold text-[#2563d9] dark:text-[#36d7ff]">
        Open workspace tools
      </Link>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none" role="tablist" aria-label="Settings sections">
        {([
          { id: 'profile', label: 'Profile', icon: User },
          { id: 'notifications', label: 'Notifications', icon: Bell },
          { id: 'security', label: 'Security & Access', icon: Shield },
          { id: 'export', label: 'Data & Reports Export', icon: Download },
        ] as const).map((tab) => {
          const active = activeTab === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                active
                  ? 'zn-app-btn-primary text-white shadow-sm'
                  : 'bg-white/80 dark:bg-[#102643]/80 text-[#425b76] dark:text-[#b5c9e2] border border-[#2563d9]/15 dark:border-white/10 hover:border-[#2563d9]/40'
              }`}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          )
        })}
      </div>
      {activeTab === 'export' && <ReportExport />}

      {isProfileLoading ? (
        <div className="zn-app-card p-12 flex flex-col items-center justify-center min-h-[260px]">
          <div className="w-9 h-9 border-4 border-[#2563d9]/20 border-t-[#2563d9] rounded-full animate-spin" />
          <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] font-bold uppercase tracking-wider mt-4">
            Loading settings...
          </p>
        </div>
      ) : (
        <>
          {/* 1. Profile Tab */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="zn-app-card zn-settings-form p-6 sm:p-8 space-y-7 max-w-4xl">
              <FormError message={profileError} />
              {/* Avatar Row */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[#2563d9]/12 dark:border-white/10">
                {avatar ? (
                  <img
                    src={avatar}
                    alt={name || 'Profile Avatar'}
                    className="w-20 h-20 rounded-full object-cover border-2 border-[#2563d9]/30 dark:border-[#36d7ff]/35 shadow-sm shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#2563d9]/18 to-[#36d7ff]/18 flex items-center justify-center text-[#2563d9] dark:text-[#36d7ff] text-2xl font-bold border border-[#2563d9]/25 dark:border-[#36d7ff]/30 shrink-0">
                    {getInitials(name)}
                  </div>
                )}

                <div className="space-y-1.5">
                  <h2 className="zn-app-heading text-lg font-bold text-[#12233b] dark:text-white">
                    {name || 'Zero Noise CEO'}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                    Workspace Owner — {email}
                  </p>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#2563d9]/25 dark:border-white/15 bg-white/80 dark:bg-[#071120]/60 text-xs font-semibold text-[#2563d9] dark:text-[#36d7ff] hover:border-[#2563d9]/50 cursor-pointer transition-colors mt-1">
                    <Upload size={13} /> Upload New Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Profile Form Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="settings-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]"
                  >
                    Full Name
                  </label>
                  <input
                    id="settings-name"
                    className="w-full px-4 py-3 zn-app-input text-sm"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={updateProfileMutation.isPending}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="settings-mobile"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="settings-mobile"
                    className="w-full px-4 py-3 zn-app-input text-sm"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    disabled={updateProfileMutation.isPending}
                    placeholder="+919876543210"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="settings-timezone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]"
                  >
                    Timezone
                  </label>
                  <TimezoneSelect
                    id="settings-timezone"
                    value={timezone}
                    onChange={setTimezone}
                    disabled={updateProfileMutation.isPending}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="settings-role"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]"
                  >
                    Professional Role
                  </label>
                  <select
                    id="settings-role"
                    className="w-full px-4 py-3 zn-app-input text-sm font-medium"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    disabled={updateProfileMutation.isPending}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Interface Theme Selector */}
              <div className="pt-5 border-t border-[#2563d9]/12 dark:border-white/10 space-y-3">
                <div>
                  <h3 className="zn-app-heading text-xs font-bold uppercase tracking-wider text-[#12233b] dark:text-white">
                    Interface Theme
                  </h3>
                  <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
                    Choose how ZERØNOISE looks across your workspace.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
                  <button
                    type="button"
                    onClick={() => handleThemeChange('light')}
                    disabled={updatePreferencesMutation.isPending}
                    className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                      theme === 'light'
                        ? 'border-[#2563d9] bg-[#2563d9]/10 ring-2 ring-[#2563d9]/20'
                        : 'border-[#2563d9]/15 dark:border-white/10 bg-white/70 dark:bg-[#071120]/60 hover:border-[#2563d9]/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Sun
                        size={17}
                        className={theme === 'light' ? 'text-[#2563d9]' : 'text-[#425b76] dark:text-[#b5c9e2]'}
                      />
                      <span className="text-xs sm:text-sm font-bold text-[#12233b] dark:text-white">
                        Light Mode
                      </span>
                    </div>
                    {theme === 'light' && (
                      <span className="w-5 h-5 rounded-full bg-[#2563d9] text-white flex items-center justify-center">
                        <Check size={12} />
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleThemeChange('dark')}
                    disabled={updatePreferencesMutation.isPending}
                    className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                      theme === 'dark'
                        ? 'border-[#36d7ff] bg-[#2563d9]/18 ring-2 ring-[#36d7ff]/25'
                        : 'border-[#2563d9]/15 dark:border-white/10 bg-white/70 dark:bg-[#071120]/60 hover:border-[#2563d9]/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Moon
                        size={17}
                        className={theme === 'dark' ? 'text-[#36d7ff]' : 'text-[#425b76] dark:text-[#b5c9e2]'}
                      />
                      <span className="text-xs sm:text-sm font-bold text-[#12233b] dark:text-white">
                        Dark Mode
                      </span>
                    </div>
                    {theme === 'dark' && (
                      <span className="w-5 h-5 rounded-full bg-[#36d7ff] text-[#071120] flex items-center justify-center">
                        <Check size={12} />
                      </span>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-[#2563d9]/12 dark:border-white/10">
                <button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="px-6 py-3 zn-app-btn-primary text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-md disabled:opacity-50"
                >
                  {updateProfileMutation.isPending && (
                    <span className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin" />
                  )}
                  Save Profile Settings
                </button>
              </div>
            </form>
          )}

          {/* 2. Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="zn-app-card p-6 sm:p-8 space-y-6 max-w-4xl">
              <div>
                <h2 className="zn-app-heading text-base font-bold text-[#12233b] dark:text-white uppercase tracking-wider">
                  Workspace Preferences &amp; System Reminders
                </h2>
                <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-1">
                  Control how reminders, system updates, and AI coaching prompts behave in your workspace.
                </p>
              </div>

              <div className="divide-y divide-[#2563d9]/10 dark:divide-white/10">
                {[
                  {
                    key: 'reminderEnabled' as const,
                    title: 'Scheduled Reminders',
                    desc: 'Enable morning check-in, deep-work, and evening review reminders.',
                    checked: !!preferencesQuery.data?.reminderEnabled,
                  },
                  {
                    key: 'notificationEnabled' as const,
                    title: 'System Notifications',
                    desc: 'Display workspace notifications when milestones are updated or achieved.',
                    checked: !!preferencesQuery.data?.notificationEnabled,
                  },
                  {
                    key: 'aiEnabled' as const,
                    title: 'AI Executive Recommendations',
                    desc: 'Enable daily AI coach prompts and workspace guidance.',
                    checked: !!preferencesQuery.data?.aiEnabled,
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 py-5 first:pt-2 last:pb-2"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <p className="text-sm font-bold text-[#12233b] dark:text-white">
                          {item.title}
                        </p>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            item.checked
                              ? 'bg-[#36d7ff]/15 text-[#087b94] dark:text-[#36d7ff]'
                              : 'bg-[#e7eff9] dark:bg-white/10 text-[#425b76] dark:text-[#b5c9e2]'
                          }`}
                        >
                          {item.checked ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                        {item.desc}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.checked}
                      aria-label={item.title}
                      disabled={!preferencesQuery.data || updatePreferencesMutation.isPending}
                      onClick={() => handleTogglePreference(item.key, item.checked)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563d9] ${
                        item.checked ? 'bg-[#2563d9] dark:bg-[#36d7ff]' : 'bg-[#CBD5E1] dark:bg-white/20'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                          item.checked ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                ))}
                <BrowserPushSettings />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={sendTestNotification.isPending}
                  onClick={() => sendTestNotification.mutate(undefined, {
                    onSuccess: () => showToast('Test notification sent. Check your notification bell.'),
                  })}
                  className="zn-app-btn-primary px-4 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  {sendTestNotification.isPending ? 'Sending…' : 'Send Test Notification'}
                </button>
                {sendTestNotification.isError && (
                  <p role="alert" className="text-xs text-red-600 dark:text-red-300">Could not send the test notification. Try again.</p>
                )}
              </div>
            </div>
          )}

          {/* 3. Security & Access Tab */}
          {activeTab === 'security' && (
            <div className="space-y-6 max-w-4xl">
              {/* Authentication Details */}
              <div className="zn-app-card p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2.5">
                  <Shield size={18} className="text-[#2563d9] dark:text-[#36d7ff]" />
                  <h2 className="zn-app-heading text-base font-bold text-[#12233b] dark:text-white uppercase tracking-wider">
                    Authentication Details
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                  Manage your workspace password and primary email address with OTP verification.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('')
                      setPassStage('request')
                      setOldPassword('')
                      setNewPassword('')
                      setConfirmPassword('')
                      setPasswordModalOpen(true)
                    }}
                    className="p-4 rounded-2xl border border-[#2563d9]/20 dark:border-white/12 bg-[#f5f9fe] dark:bg-[#071120]/65 hover:border-[#2563d9]/50 dark:hover:border-[#36d7ff]/50 text-left flex items-center gap-3.5 transition-all"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#2563d9]/12 text-[#2563d9] dark:text-[#36d7ff] flex items-center justify-center shrink-0">
                      <Key size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#12233b] dark:text-white">
                        Change Workspace Password
                      </p>
                      <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
                        Verify current password &amp; email OTP
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('')
                      setEmailStage('request')
                      setNewEmail('')
                      setEmailOtp('')
                      setEmailModalOpen(true)
                    }}
                    className="p-4 rounded-2xl border border-[#2563d9]/20 dark:border-white/12 bg-[#f5f9fe] dark:bg-[#071120]/65 hover:border-[#2563d9]/50 dark:hover:border-[#36d7ff]/50 text-left flex items-center gap-3.5 transition-all"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#36d7ff]/12 text-[#087b94] dark:text-[#36d7ff] flex items-center justify-center shrink-0">
                      <Mail size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#12233b] dark:text-white">
                        Update Email Address
                      </p>
                      <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
                        Current: {email}
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Session Control (Separate from Danger Zone) */}
              <div className="zn-app-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="zn-app-heading text-sm font-bold text-[#12233b] dark:text-white">
                    Active Session
                  </h3>
                  <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
                    Sign out of your current Zero Noise CEO OS session on this device.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await authService.logout()
                    router.push('/login')
                  }}
                  className="px-5 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 bg-white/80 dark:bg-[#071120]/70 text-[#12233b] dark:text-white text-xs sm:text-sm font-semibold hover:border-[#2563d9]/50 inline-flex items-center justify-center gap-2 shrink-0"
                >
                  <LogOut size={15} /> Log Out
                </button>
              </div>

              {/* Danger Zone */}
              <div className="rounded-[22px] bg-red-500/5 border border-red-500/25 p-6 sm:p-7 space-y-4">
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                  <AlertTriangle size={18} />
                  <h2 className="zn-app-heading text-base font-bold">Danger Zone</h2>
                </div>
                <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] leading-relaxed">
                  Deleting your account removes access to your workspace, tracked activities, goals, and history. Please confirm carefully before proceeding.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setDeleteOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Change Workspace Password Modal */}
      <Modal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Update Password"
      >
        <div className="space-y-4">
          {errorMsg && (
            <div className="p-3 text-xs rounded-xl bg-red-500/10 border border-red-500/25 text-red-500 font-semibold">
              {errorMsg}
            </div>
          )}

          {passStage === 'request' && (
            <form onSubmit={handleRequestPasswordChange} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                  placeholder="••••••••"
                />
              </div>
              <PasswordRequirementsChecklist
                password={newPassword}
                confirmPassword={confirmPassword}
                onValidationChange={setIsPasswordValid}
              />

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-xs font-semibold text-[#12233b] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !isPasswordValid}
                  className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
                >
                  {loading ? 'Sending OTP...' : 'Request OTP'}
                </button>
              </div>
            </form>
          )}

          {passStage === 'verify' && (
            <form onSubmit={handleVerifyPasswordChange} className="space-y-4">
              <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] text-center">
                Enter the 6-digit OTP code sent to your email to verify password changes.
              </p>
              <OtpInput value={passOtp} onChange={setPassOtp} length={6} disabled={loading} />
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPassStage('request')}
                  className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-xs font-semibold text-[#12233b] dark:text-white"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={passOtp.length !== 6 || loading}
                  className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify & Update'}
                </button>
              </div>
            </form>
          )}
        </div>
      </Modal>

      {/* Update Email Modal */}
      <Modal
        open={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        title="Update Email Address"
      >
        <div className="space-y-4">
          {errorMsg && (
            <div className="p-3 text-xs rounded-xl bg-red-500/10 border border-red-500/25 text-red-500 font-semibold">
              {errorMsg}
            </div>
          )}

          {emailStage === 'request' && (
            <form onSubmit={handleRequestEmailChange} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                  New Email Address
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                  placeholder="you@example.com"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEmailModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-xs font-semibold text-[#12233b] dark:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
                >
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </div>
            </form>
          )}

          {emailStage === 'verify' && (
            <form onSubmit={handleVerifyEmailChange} className="space-y-4">
              <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] text-center">
                We have sent a 6-digit OTP code to{' '}
                <strong className="text-[#12233b] dark:text-white">{newEmail}</strong>. Verify it
                here to complete the change.
              </p>
              <OtpInput value={emailOtp} onChange={setEmailOtp} length={6} disabled={loading} />
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEmailStage('request')}
                  className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-xs font-semibold text-[#12233b] dark:text-white"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={emailOtp.length !== 6 || loading}
                  className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
                >
                  {loading ? 'Confirming...' : 'Confirm Email'}
                </button>
              </div>
            </form>
          )}
        </div>
      </Modal>

      {/* Delete Account Modal */}
      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Account" size="compact" tone="danger"
        preventOverlayClose
      >
        <div className="space-y-4">
          <div className="bg-red-500/10 border border-red-500/25 rounded-xl p-3.5">
            <p className="text-xs text-red-600 dark:text-red-400 font-semibold">
              This action cannot be undone. Your workspace access and data will be removed.
            </p>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
              Type &quot;DELETE&quot; to confirm
            </label>
            <input
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              placeholder="DELETE"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-[#2563d9]/10 dark:border-white/10">
            <button
              type="button"
              onClick={() => {
                setDeleteOpen(false)
                setDeleteInput('')
              }}
              className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleteInput !== 'DELETE'}
              onClick={async () => {
                await authService.logout()
                router.push('/login')
              }}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Delete Account
            </button>
          </div>
        </div>
      </Modal>

      {/* Toast Alert */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="fixed bottom-6 right-6 zn-app-btn-primary px-5 py-3 rounded-2xl shadow-lg text-xs font-bold flex items-center gap-2 z-50"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
