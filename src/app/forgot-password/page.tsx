'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Mail, ShieldCheck, KeyRound, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import AuthStage from '@/components/auth/AuthStage'
import OtpInput from '@/components/OtpInput'
import PasswordRequirementsChecklist from '@/components/PasswordRequirementsChecklist'
import { authService } from '@/services/auth-service'
import { setAccessToken } from '@/services/api-client'

type ResetStage = 'email' | 'otp' | 'password' | 'success'

const STAGES = {
  email: { title: 'Forgot Password', icon: Mail, landmark: 'lock', step: 0 },
  otp: { title: 'Verify your one-time code', icon: ShieldCheck, landmark: 'lock', step: 1 },
  password: { title: 'Set a New Password', icon: KeyRound, landmark: 'shield', step: 0 },
  success: { title: 'Password Reset', icon: CheckCircle2, landmark: 'shield', step: 1 },
} as const

export default function PasswordRecoveryPage() {
  const router = useRouter()
  const [stage, setStage] = useState<ResetStage>('email')
  const [resetEmail, setResetEmail] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isPasswordValid, setIsPasswordValid] = useState(false)
  const [otpTimer, setOtpTimer] = useState(300)
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (stage === 'otp' && otpTimer > 0) {
      const interval = setInterval(() => setOtpTimer((t) => t - 1), 1000)
      return () => clearInterval(interval)
    }
  }, [stage, otpTimer])

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')
    try {
      await authService.forgotPassword(resetEmail)
      setOtpCode('')
      setOtpTimer(300)
      setStage('otp')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrorMsg(msg || 'Failed to dispatch OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await authService.verifyOtp(resetEmail, otpCode)
      if (res.verified) {
        setStage('password')
      } else {
        setErrorMsg('Invalid verification code')
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrorMsg(msg || 'OTP verification failed')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match')
      return
    }
    setLoading(true)
    setErrorMsg('')
    try {
      await authService.resetPassword({
        email: resetEmail,
        code: otpCode,
        password: newPassword,
      })

      setStage('success')
      setAccessToken(null)
      const theme = localStorage.getItem('theme')
      localStorage.clear()
      if (theme) localStorage.setItem('theme', theme)
      sessionStorage.clear()

    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrorMsg(msg || 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }
  const heading = useRef<HTMLHeadingElement>(null)
  const { title, icon: StageIcon, landmark, step } = STAGES[stage]
  useEffect(() => { heading.current?.focus() }, [stage])
  useEffect(() => {
    if (stage !== 'success') return
    const timer = window.setTimeout(() => router.replace('/login?message=changed'), 1500)
    return () => window.clearTimeout(timer)
  }, [stage, router])

  return (
    <AuthStage landmark={landmark} bearing={.68} layout="entry" step={step} back={{ href: '/login', label: 'Back to Sign In' }}>
      <section className="zn-auth-card zn-auth-recovery-card" aria-labelledby="forgot-password-title" aria-busy={loading}>
          <span className="zn-auth-stage-icon"><StageIcon size={23} aria-hidden="true" /></span>
          <h1 ref={heading} tabIndex={-1} id="forgot-password-title" className="zn-auth-heading">{title}</h1>
          {errorMsg && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs font-semibold"
            >
              {errorMsg}
            </div>
          )}

          {stage === 'email' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] text-center leading-relaxed">
                Enter your registered email and we will send you a 6-digit OTP code.
              </p>
              <div className="space-y-1.5">
                <label
                  htmlFor="reset-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]"
                >
                  Email Address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full px-4 zn-auth-input text-sm"
                  placeholder="you@example.com"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => router.replace('/login')}
                  className="flex-1 h-12 rounded-[14px] border border-[#2563d9]/20 dark:border-white/15 bg-white/70 dark:bg-white/5 text-[#12233b] dark:text-white text-sm font-semibold hover:bg-[#2563d9]/5 dark:hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 zn-auth-btn-primary text-sm font-semibold disabled:opacity-50"
                >
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </div>
            </form>
          )}

          {stage === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] text-center">
                If this email is registered, check{' '}
                <strong className="text-[#12233b] dark:text-white">{resetEmail}</strong> for a 6-digit code.
              </p>

              <div className="zn-auth-otp">
                <OtpInput value={otpCode} onChange={setOtpCode} length={6} disabled={loading} />
              </div>

              <div className="text-center text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2]">
                {otpTimer > 0 ? (
                  <span>Resend OTP in ({formatTimer(otpTimer)})</span>
                ) : (
                  <button
                    type="button"
                    disabled={loading} onClick={handleSendOtp}
                    className="text-[#2563d9] dark:text-[#36d7ff] hover:underline"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  disabled={loading} onClick={() => setStage('email')}
                  className="flex-1 h-12 rounded-[14px] border border-[#2563d9]/20 dark:border-white/15 bg-white/70 dark:bg-white/5 text-[#12233b] dark:text-white text-sm font-semibold"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={otpCode.length !== 6 || loading}
                  className="flex-1 zn-auth-btn-primary text-sm font-semibold disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
              </div>
            </form>
          )}

          {stage === 'password' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] text-center">
                Enter your new workspace password credentials.
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="reset-new-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="reset-new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-4 pr-11 zn-auth-input text-sm"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#425b76] dark:text-[#b5c9e2]"
                  >
                    {showNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reset-confirm-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="reset-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-4 pr-11 zn-auth-input text-sm"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#425b76] dark:text-[#b5c9e2]"
                  >
                    {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <PasswordRequirementsChecklist
                password={newPassword}
                confirmPassword={confirmPassword}
                onValidationChange={setIsPasswordValid}
              />

              <button
                type="submit"
                disabled={loading || !isPasswordValid}
                className="w-full zn-auth-btn-primary text-sm font-semibold disabled:opacity-50"
              >
                {loading ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          )}

          {stage === 'success' && (
            <div className="text-center py-4 space-y-5" role="status">
              <p className="text-sm text-[#425b76] dark:text-[#b5c9e2] leading-relaxed">
                Your password has been updated successfully. You can now sign in with your new credentials.
              </p>
              <button
                type="button"
                onClick={() => router.replace('/login?message=changed')}
                className="w-full zn-auth-btn-primary text-sm font-semibold"
              >
                Back to Sign In
              </button>
            </div>
          )}
      </section>
    </AuthStage>
  )
}
