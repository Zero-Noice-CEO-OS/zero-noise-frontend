'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import ZeroNoiseLogo from '@/components/ZeroNoiseLogo'
import { useSearchParams } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ChevronLeft, Eye, EyeOff, ArrowRight, Mail, LockKeyhole } from 'lucide-react'
import SiteEnvironment from '@/components/public-site/SiteEnvironment'
import ThemeSwitch from '@/components/public-site/ThemeSwitch'
import { useLoginMutation } from '@/hooks/useAuth'
import '@/components/auth/auth.css'
import AuthVisualPanel from '@/components/auth/AuthVisualPanel'

export default function Login() {
  const searchParams = useSearchParams()
  const prefersReduced = useReducedMotion()

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [toastMessage, setToastMessage] = useState('')

  const loginMutation = useLoginMutation()

  useEffect(() => {
    const msg = searchParams.get('message')
    if (msg === 'changed') {
      setToastMessage('Password updated successfully. Please log in again using your new password.')
      const timer = setTimeout(() => setToastMessage(''), 5000)
      return () => clearTimeout(timer)
    }
  }, [searchParams])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    loginMutation.mutate({ email, password })
  }

  return (
    <div className="zn-auth zn-auth-layout">
      <SiteEnvironment landmark="entrance" bearing={.09} layout="entry" />
      {/* Left Split Panel (Desktop & TV) */}
      <AuthVisualPanel
        headline="The professional workspace for"
        highlightedWord="startup leaders."
        description="Zero Noise CEO OS is an integrated suite built to manage priorities, track focus capacity, benchmark metrics, and coach you daily using AI insights."
        badgeLabel="Cockpit"
        cardTitle="Executive Suite"
        cardBody="Sign in to access your daily command center, structured activity audits, deep work timers, and AI performance advisor."
      />

      {/* Right Panel: Sign-In Form */}
      <main className="zn-auth-main flex-1 flex flex-col justify-between p-5 sm:p-8 lg:p-12 relative min-h-screen lg:min-h-0">
        {/* Top Bar: Back & Theme Toggle */}
        <div className="flex items-center justify-between gap-4 z-20">
          <Link
            href="/"
            className="zn-auth-secondary inline-flex items-center gap-1.5 text-xs sm:text-sm"
          >
            <ChevronLeft size={16} /> Back
          </Link>

          <ThemeSwitch />
        </div>

        {/* Center Form Container */}
        <div className="my-auto py-8 flex flex-col items-center justify-center w-full">
          {/* Mobile & Tablet Original Logo */}
          <div className="lg:hidden mb-6">
            <Link href="/" aria-label="ZERØNOISE Home" className="inline-block">
              <ZeroNoiseLogo
                priority
                className="w-[155px] sm:w-[180px] h-auto object-contain select-none"
              />
            </Link>
          </div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[460px] zn-auth-card rounded-[26px] p-6 sm:p-9"
          >
            <div className="mb-7">
              <h1
                className="zn-auth-heading font-bold text-[#12233b] dark:text-[#f4f9ff]"
                style={{ fontSize: 'clamp(1.75rem, 2.5vw, 2.25rem)' }}
              >
                Welcome Back
              </h1>
              <p className="text-sm text-[#425b76] dark:text-[#b5c9e2] mt-1.5">
                Sign in to your private cockpit
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <AnimatePresence>
                {toastMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    role="status"
                    className="p-3.5 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm font-medium"
                  >
                    {toastMessage}
                  </motion.div>
                )}
              </AnimatePresence>

              {loginMutation.isError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs sm:text-sm font-medium"
                >
                  Invalid email or password.
                </div>
              )}

              <div className="space-y-2">
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]"
                >
                  Email Address
                </label>
                <div className="zn-auth-field">
                  <Mail size={17} className="zn-auth-field-icon" aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    disabled={loginMutation.isPending}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 zn-auth-input text-sm sm:text-base disabled:opacity-55"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]"
                  >
                    Password
                  </label>
                  <Link href="/forgot-password" className="zn-auth-link text-xs font-semibold">Forgot password?</Link>
                </div>

                <div className="zn-auth-field">
                  <LockKeyhole size={17} className="zn-auth-field-icon" aria-hidden="true" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    disabled={loginMutation.isPending}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-12 zn-auth-input text-sm sm:text-base disabled:opacity-55"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    disabled={loginMutation.isPending}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#425b76] dark:text-[#b5c9e2] hover:text-[#12233b] dark:hover:text-white disabled:opacity-50"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginMutation.isPending}
                className="w-full zn-auth-btn-primary text-sm sm:text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-55 mt-2"
              >
                {loginMutation.isPending ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    Sign In to Workspace <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-7">
              Don&apos;t have a workspace?{' '}
              <Link
                href="/signup"
                className="font-semibold text-[#2563d9] dark:text-[#36d7ff] hover:underline"
              >
                Register Account
              </Link>
            </p>
          </motion.div>
        </div>

        {/* Mobile Footer Note */}
        <p className="lg:hidden text-center text-xs text-[#425b76] dark:text-[#b5c9e2] pb-2">
          © 2026 Zero Noise CEO OS. All rights reserved.
        </p>
      </main>
    </div>
  )
}
