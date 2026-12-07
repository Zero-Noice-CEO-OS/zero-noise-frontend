'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  Sparkles,
  ChevronLeft,
  Sun,
  Moon,
  Eye,
  EyeOff,
  Check,
  User,
  Briefcase,
  Award,
  GraduationCap,
  Zap,
  Users,
  Code,
  Brush,
  BarChart,
  ShieldCheck,
  Heart,
  Landmark,
  HelpCircle,
  ArrowRight,
} from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useSignupMutation } from '@/hooks/useAuth'
import PasswordRequirementsChecklist from '@/components/PasswordRequirementsChecklist'
import '@/components/auth/auth.css'
import AuthVisualPanel from '@/components/auth/AuthVisualPanel'

const ROLES = [
  { name: 'Founder', icon: Award },
  { name: 'CEO', icon: Briefcase },
  { name: 'Student Founder', icon: GraduationCap },
  { name: 'Entrepreneur', icon: Zap },
  { name: 'Freelancer', icon: User },
  { name: 'Manager', icon: Users },
  { name: 'Product Manager', icon: ShieldCheck },
  { name: 'Developer', icon: Code },
  { name: 'Designer', icon: Brush },
  { name: 'Marketing Lead', icon: BarChart },
  { name: 'Sales Leader', icon: Landmark },
  { name: 'Consultant', icon: Heart },
  { name: 'Creator', icon: Sparkles },
  { name: 'Investor', icon: Landmark },
  { name: 'Other', icon: HelpCircle },
]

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
  const { theme, toggle } = useTheme()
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
    <div className="zn-auth min-h-screen flex flex-col lg:flex-row relative overflow-x-hidden transition-colors duration-300">
      {/* Left Split Panel (Desktop & TV) */}
      <AuthVisualPanel
        headline="Build your personal"
        highlightedWord="growth engine."
        description="Configure your focus slots, score daily energy indicators, monitor skill radars, and align operational tasks with high-level priorities."
        badgeLabel={`Step ${step} of 2`}
        cardTitle="Setup Wizard"
        cardBody={
          step === 1
            ? 'Initialize your dashboard by providing your account details. No credit card required during setup.'
            : 'Select the role that best describes you to personalize your Zero Noise CEO OS workspace.'
        }
      />

      {/* Right Panel: Registration & Role Selection */}
      <main className="flex-1 flex flex-col justify-between p-5 sm:p-8 lg:p-10 relative min-h-screen lg:min-h-0 overflow-y-auto">
        {/* Top Bar: Back & Theme Toggle */}
        <div className="flex items-center justify-between gap-4 z-20">
          <button
            type="button"
            onClick={() => (step === 2 ? setStep(1) : router.push('/'))}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5 transition-colors"
          >
            <ChevronLeft size={16} /> Back
          </button>

          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="p-2.5 rounded-full border border-[#6C3BFF]/20 dark:border-white/15 bg-white/80 dark:bg-[#151B38]/80 text-[#47516D] dark:text-[#F8FAFF] hover:border-[#6C3BFF]/50 dark:hover:border-[#00DDF1]/50 transition-all"
          >
            {theme === 'dark' ? (
              <Sun size={16} className="text-[#00DDF1]" />
            ) : (
              <Moon size={16} className="text-[#6C3BFF]" />
            )}
          </button>
        </div>

        {/* Center Card */}
        <div className="my-auto py-6 flex flex-col items-center justify-center w-full">
          {/* Mobile & Tablet Original Logo */}
          <div className="lg:hidden mb-5">
            <Link href="/" aria-label="ZERØNOISE Home" className="inline-block">
              <Image
                src="/images/zero-noise-logo.png"
                alt="ZERØNOISE"
                width={1024}
                height={170}
                priority
                unoptimized
                className="w-[155px] sm:w-[180px] h-auto object-contain select-none"
              />
            </Link>
          </div>

          <motion.div
            layout={!prefersReduced}
            className={`w-full ${
              step === 2 ? 'max-w-[640px]' : 'max-w-[480px]'
            } zn-auth-card rounded-[26px] p-6 sm:p-9 transition-all duration-300`}
          >
            {/* Step Progress Indicator */}
            <nav aria-label="Registration steps" className="flex items-center justify-between gap-3 mb-7 pb-5 border-b border-[#6C3BFF]/12 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    step > 1
                      ? 'bg-[#00DDF1] text-[#090D20]'
                      : 'bg-gradient-to-br from-[#6C3BFF] to-[#5265F5] text-white'
                  }`}
                >
                  {step > 1 ? <Check size={14} /> : '1'}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-[#111735] dark:text-white">
                  Account Info
                </span>
              </div>

              <div className="flex-1 h-0.5 rounded-full bg-[#6C3BFF]/15 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#6C3BFF] to-[#00DDF1] transition-all duration-300"
                  style={{ width: step === 2 ? '100%' : '50%' }}
                />
              </div>

              <div className="flex items-center gap-2.5">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    step === 2
                      ? 'bg-gradient-to-br from-[#6C3BFF] to-[#00DDF1] text-white'
                      : 'bg-[#6C3BFF]/12 dark:bg-white/10 text-[#47516D] dark:text-[#B9C4DE]'
                  }`}
                >
                  2
                </span>
                <span
                  className={`text-xs font-bold uppercase tracking-wider ${
                    step === 2
                      ? 'text-[#111735] dark:text-white'
                      : 'text-[#47516D] dark:text-[#B9C4DE]'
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
                  <div className="mb-6">
                    <h1
                      className="zn-auth-heading font-bold text-[#111735] dark:text-[#F8FAFF]"
                      style={{ fontSize: 'clamp(1.65rem, 2.4vw, 2.1rem)' }}
                    >
                      Create Workspace
                    </h1>
                    <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] mt-1">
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
                        className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]"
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
                        className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]"
                      >
                        Email Address
                      </label>
                      <input
                        id="signup-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 zn-auth-input text-sm sm:text-base"
                        placeholder="you@example.com"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="signup-password"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="signup-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full pl-4 pr-12 zn-auth-input text-sm sm:text-base"
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white"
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
                  <div>
                    <h1
                      className="zn-auth-heading font-bold text-[#111735] dark:text-[#F8FAFF]"
                      style={{ fontSize: 'clamp(1.65rem, 2.4vw, 2.1rem)' }}
                    >
                      What best describes you?
                    </h1>
                    <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] mt-1">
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
                        <button
                          key={r.name}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setSelectedRole(r.name)}
                          className={`p-3.5 sm:p-4 rounded-2xl border text-center flex flex-col items-center justify-center gap-2 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3BFF] dark:focus-visible:ring-[#00DDF1] ${
                            active
                              ? 'border-[#6C3BFF] dark:border-[#00DDF1] bg-[#6C3BFF]/10 dark:bg-[#6C3BFF]/22 text-[#111735] dark:text-white shadow-[0_0_24px_-6px_rgba(108,59,255,0.45)] font-semibold'
                              : 'border-[#6C3BFF]/15 dark:border-white/10 bg-white/70 dark:bg-[#090D20]/60 text-[#47516D] dark:text-[#B9C4DE] hover:border-[#6C3BFF]/40 dark:hover:border-[#00DDF1]/40 hover:text-[#111735] dark:hover:text-white'
                          }`}
                        >
                          <Icon
                            size={20}
                            className={
                              active
                                ? 'text-[#6C3BFF] dark:text-[#00DDF1]'
                                : 'text-[#47516D] dark:text-[#B9C4DE]'
                            }
                          />
                          <span className="text-xs leading-tight">{r.name}</span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="signup-timezone" className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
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

                  <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4 border-t border-[#6C3BFF]/12 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      disabled={signupMutation.isPending}
                      className="flex-1 h-[52px] rounded-[14px] border border-[#6C3BFF]/20 dark:border-white/15 bg-white/75 dark:bg-white/5 text-[#111735] dark:text-white font-semibold text-sm hover:bg-[#6C3BFF]/5 dark:hover:bg-white/10 transition-colors"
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

            <p className="text-center text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] mt-6">
              Already have a workspace?{' '}
              <Link
                href="/login"
                className="font-semibold text-[#6C3BFF] dark:text-[#00DDF1] hover:underline"
              >
                Sign In
              </Link>
            </p>
          </motion.div>
        </div>

        <p className="lg:hidden text-center text-xs text-[#47516D] dark:text-[#B9C4DE] pb-2">
          © 2026 Zero Noise CEO OS. All rights reserved.
        </p>
      </main>
    </div>
  )
}
