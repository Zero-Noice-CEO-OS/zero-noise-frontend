'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ChevronLeft, Sun, Moon, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useLoginMutation } from '@/hooks/useAuth'
import '@/components/auth/auth.css'
import AuthVisualPanel from '@/components/auth/AuthVisualPanel'
import ForgotPasswordModal from '@/components/auth/ForgotPasswordModal'

export default function Login() {
  const searchParams = useSearchParams()
  const { theme, toggle } = useTheme()
  const prefersReduced = useReducedMotion()

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [toastMessage, setToastMessage] = useState('')
  const [resetOpen, setResetOpen] = useState(false)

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
    <div className="zn-auth min-h-screen flex flex-col lg:flex-row relative overflow-x-hidden transition-colors duration-300">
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
      <main className="flex-1 flex flex-col justify-between p-5 sm:p-8 lg:p-12 relative min-h-screen lg:min-h-0">
        {/* Top Bar: Back & Theme Toggle */}
        <div className="flex items-center justify-between gap-4 z-20">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5 transition-colors"
          >
            <ChevronLeft size={16} /> Back
          </Link>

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

        {/* Center Form Container */}
        <div className="my-auto py-8 flex flex-col items-center justify-center w-full">
          {/* Mobile & Tablet Original Logo */}
          <div className="lg:hidden mb-6">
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
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[460px] zn-auth-card rounded-[26px] p-6 sm:p-9"
          >
            <div className="mb-7">
              <h1
                className="zn-auth-heading font-bold text-[#111735] dark:text-[#F8FAFF]"
                style={{ fontSize: 'clamp(1.75rem, 2.5vw, 2.25rem)' }}
              >
                Welcome Back
              </h1>
              <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] mt-1.5">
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
                  className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  disabled={loginMutation.isPending}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 zn-auth-input text-sm sm:text-base disabled:opacity-55"
                  placeholder="you@example.com"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setResetOpen(true)}
                    disabled={loginMutation.isPending}
                    className="text-xs font-semibold text-[#6C3BFF] dark:text-[#00DDF1] hover:underline disabled:opacity-50"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    disabled={loginMutation.isPending}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-4 pr-12 zn-auth-input text-sm sm:text-base disabled:opacity-55"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    disabled={loginMutation.isPending}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white disabled:opacity-50"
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

            <p className="text-center text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] mt-7">
              Don&apos;t have a workspace?{' '}
              <Link
                href="/signup"
                className="font-semibold text-[#6C3BFF] dark:text-[#00DDF1] hover:underline"
              >
                Register Account
              </Link>
            </p>
          </motion.div>
        </div>

        {/* Mobile Footer Note */}
        <p className="lg:hidden text-center text-xs text-[#47516D] dark:text-[#B9C4DE] pb-2">
          © 2026 Zero Noise CEO OS. All rights reserved.
        </p>
      </main>

      <ForgotPasswordModal open={resetOpen} onClose={() => setResetOpen(false)} />
    </div>
  )
}
