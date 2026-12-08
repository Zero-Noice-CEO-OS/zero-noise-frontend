'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
} from 'lucide-react'
import { useSignupMutation } from '@/hooks/useAuth'
import PasswordRequirementsChecklist from '@/components/PasswordRequirementsChecklist'
import AuthStage from '@/components/auth/AuthStage'
import { ROLES } from '@/components/auth/roles'

const FALLBACK_TIMEZONES = [
  'America/Los_Angeles',
  'America/New_York',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Africa/Johannesburg',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Pacific/Auckland',
]

export default function Signup() {
  const router = useRouter()
  const prefersReduced = useReducedMotion()

  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isPasswordValid, setIsPasswordValid] = useState(false)
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedRole, setSelectedRole] = useState('Founder')
  const [timezone, setTimezone] = useState('UTC')
  const [timezoneOptions, setTimezoneOptions] = useState(['UTC'])

  const signupMutation = useSignupMutation()
  const focusRoleHeading = useCallback((heading: HTMLHeadingElement | null) => heading?.focus(), [])

  useEffect(() => {
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    const supported = Intl.supportedValuesOf?.('timeZone') ?? FALLBACK_TIMEZONES
    setTimezoneOptions(Array.from(new Set(['UTC', detected, ...supported])).sort())
    setTimezone(detected)
  }, [])

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim() && email.trim() && isPasswordValid) {
      setStep(2)
    }
  }

  const handleSignup = () => {
    signupMutation.mutate({ name, email, password, role: selectedRole, timezone })
  }

  return (
    <AuthStage landmark="studio" bearing={1.12} layout="entry" step={step - 1}
      back={{ onClick: () => (step === 2 ? setStep(1) : router.push('/')), label: step === 2 ? 'Back to account information' : 'Back to home' }}>
    <motion.div
      layout={!prefersReduced}
      className="zn-auth-card zn-auth-card-wide"
    >
      {/* Step Progress Indicator */}
      <nav aria-label="Registration steps" className="zn-auth-progress flex items-center justify-between gap-3 mb-7 pb-5 border-b border-[#2563d9]/12 dark:border-white/10">
        <div aria-current={step === 1 ? 'step' : undefined} className="flex items-center gap-2.5">
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
              step > 1
                ? 'bg-[#36d7ff] text-[#071120]'
                : 'bg-gradient-to-br from-[#2563d9] to-[#4f7cff] text-white'
            }`}
          >
            {step > 1 ? <Check size={14} /> : '1'}
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-[#12233b] dark:text-white">
            Account Info
          </span>
        </div>

        <div className="flex-1 h-0.5 rounded-full bg-[#2563d9]/15 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#2563d9] to-[#36d7ff] transition-all duration-300"
            style={{ width: step === 2 ? '100%' : '50%' }}
          />
        </div>

        <div aria-current={step === 2 ? 'step' : undefined} className="flex items-center gap-2.5">
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
              step === 2
                ? 'bg-gradient-to-br from-[#2563d9] to-[#36d7ff] text-white'
                : 'bg-[#2563d9]/12 dark:bg-white/10 text-[#425b76] dark:text-[#b5c9e2]'
            }`}
          >
            2
          </span>
          <span
            className={`text-xs font-bold uppercase tracking-wider ${
              step === 2
                ? 'text-[#12233b] dark:text-white'
                : 'text-[#425b76] dark:text-[#b5c9e2]'
            }`}
          >
            Your Role
          </span>
        </div>
      </nav>

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="step1"
            initial={prefersReduced ? false : { opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, x: 12 }}
            transition={{ duration: 0.2 }}
          >
            <div className="zn-auth-card-intro mb-6">
              <h1
                className="zn-auth-heading"
              >
                Create Workspace
              </h1>
              <p className="text-sm text-[#425b76] dark:text-[#b5c9e2] mt-1">
                Start building your executive operating system
              </p>
            </div>

            <form onSubmit={handleNextStep} className="space-y-4">
              {signupMutation.isError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs sm:text-sm font-medium"
                >
                  {(signupMutation.error as { response?: { data?: { message?: string } } })
                    ?.response?.data?.message || 'Registration failed. Please try again.'}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]"
                >
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 zn-auth-input text-sm sm:text-base"
                  placeholder="Enter your full name"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]"
                >
                  Email Address
                </label>
                <div className="zn-auth-field">
                  <Mail size={17} className="zn-auth-field-icon" aria-hidden="true" />
                  <input
                    id="signup-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 zn-auth-input text-sm sm:text-base"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]"
                >
                  Password
                </label>
                <div className="zn-auth-field">
                  <LockKeyhole size={17} className="zn-auth-field-icon" aria-hidden="true" />
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-12 zn-auth-input text-sm sm:text-base"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#425b76] dark:text-[#b5c9e2] hover:text-[#12233b] dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <PasswordRequirementsChecklist
                  password={password}
                  onValidationChange={setIsPasswordValid}
                />
              </div>

              <button
                type="submit"
                disabled={!isPasswordValid || !name.trim() || !email.trim()}
                className="w-full zn-auth-btn-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-45"
              >
                Continue <ArrowRight size={17} />
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="step2"
            initial={prefersReduced ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <div className="zn-auth-card-intro">
              <h1
                ref={focusRoleHeading}
                tabIndex={-1}
                className="zn-auth-heading"
              >
                What best describes you?
              </h1>
              <p className="text-sm text-[#425b76] dark:text-[#b5c9e2] mt-1">
                This helps us personalize your Zero Noise experience.
              </p>
            </div>

            {signupMutation.isError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs sm:text-sm font-medium"
              >
                {(signupMutation.error as { response?: { data?: { message?: string } } })
                  ?.response?.data?.message || 'Registration failed. Please try again.'}
              </div>
            )}

            <div
              role="radiogroup"
              aria-label="Select your role"
              className="grid grid-cols-2 sm:grid-cols-3 gap-3"
            >
              {ROLES.map((r) => {
                const active = selectedRole === r.name
                const Icon = r.icon
                return (
                  <label key={r.name} className="zn-site-card zn-site-card--interactive zn-auth-role">
                    <input type="radio" name="signup-role" className="sr-only"
                      checked={active} onChange={() => setSelectedRole(r.name)} disabled={signupMutation.isPending} />
                    <Icon size={20} aria-hidden="true" />
                    <span>{r.name}</span>
                    {active && <Check size={13} className="zn-auth-role-check" aria-hidden="true" />}
                  </label>
                )
              })}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-timezone" className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                Timezone
              </label>
              <select
                id="signup-timezone"
                value={timezone}
                onChange={(event) => setTimezone(event.target.value)}
                disabled={signupMutation.isPending}
                className="w-full px-4 zn-auth-input text-sm sm:text-base disabled:opacity-55"
              >
                {timezoneOptions.map((option) => (
                  <option key={option} value={option}>{option.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4 border-t border-[#2563d9]/12 dark:border-white/10">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={signupMutation.isPending}
                className="flex-1 h-[52px] rounded-[14px] border border-[#2563d9]/20 dark:border-white/15 bg-white/75 dark:bg-white/5 text-[#12233b] dark:text-white font-semibold text-sm hover:bg-[#2563d9]/5 dark:hover:bg-white/10 transition-colors"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleSignup}
                disabled={signupMutation.isPending}
                className="flex-1 zn-auth-btn-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-55"
              >
                {signupMutation.isPending ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Initializing...
                  </>
                ) : (
                  <>
                    Complete Setup <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-center text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-6">
        Already have a workspace?{' '}
        <Link
          href="/login"
          className="font-semibold text-[#2563d9] dark:text-[#36d7ff] hover:underline"
        >
          Sign In
        </Link>
      </p>
    </motion.div>
    </AuthStage>
  )
}
