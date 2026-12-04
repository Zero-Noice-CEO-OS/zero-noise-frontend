'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Mail, ShieldCheck, KeyRound, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import OtpInput from '@/components/OtpInput'
import PasswordRequirementsChecklist from '@/components/PasswordRequirementsChecklist'
import { authService } from '@/services/auth-service'
import { setAccessToken } from '@/services/api-client'

interface ForgotPasswordModalProps {
  open: boolean
  onClose: () => void
}

type ResetStage = 'email' | 'otp' | 'password' | 'success'

export default function ForgotPasswordModal({ open, onClose }: ForgotPasswordModalProps) {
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
    if (!open) {
      setStage('email')
      setErrorMsg('')
      setOtpCode('')
      setNewPassword('')
      setConfirmPassword('')
      return
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  useEffect(() => {
    if (open && stage === 'otp' && otpTimer > 0) {
      const interval = setInterval(() => setOtpTimer((t) => t - 1), 1000)
      return () => clearInterval(interval)
    }
  }, [open, stage, otpTimer])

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
      localStorage.clear()
      sessionStorage.clear()

      setTimeout(() => {
        onClose()
        router.push('/login?message=changed')
      }, 1500)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setErrorMsg(msg || 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }

  const StageIcon =
    stage === 'email'
      ? Mail
      : stage === 'otp'
        ? ShieldCheck
        : stage === 'password'
          ? KeyRound
          : CheckCircle2

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-password-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#090D20]/65 dark:bg-[#040612]/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-md zn-auth-card rounded-[26px] p-6 sm:p-8 max-h-[92dvh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close password recovery modal"
              className="absolute top-5 right-5 p-2 rounded-full border border-[#6C3BFF]/15 dark:border-white/10 text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5 transition-colors"
            >
              <X size={17} />
            </button>

            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6C3BFF] to-[#00DDF1] text-white flex items-center justify-center shadow-lg mb-3">
                <StageIcon size={22} />
              </div>
              <h2
                id="forgot-password-title"
                className="zn-auth-heading text-xl sm:text-2xl font-bold text-[#111735] dark:text-white"
              >
                {stage === 'success' ? 'Password Reset' : 'Forgot Password'}
              </h2>
            </div>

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
                <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] text-center leading-relaxed">
                  Enter your registered email and we will send you a 6-digit OTP code.
                </p>
                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]"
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
                    onClick={onClose}
                    className="flex-1 h-12 rounded-[14px] border border-[#6C3BFF]/20 dark:border-white/15 bg-white/70 dark:bg-white/5 text-[#111735] dark:text-white text-sm font-semibold hover:bg-[#6C3BFF]/5 dark:hover:bg-white/10 transition-colors"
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
                <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] text-center">
                  We&apos;ve sent a 6-digit code to{' '}
                  <strong className="text-[#111735] dark:text-white">{resetEmail}</strong>
                </p>

                <OtpInput value={otpCode} onChange={setOtpCode} length={6} disabled={loading} />

                <div className="text-center text-xs font-semibold text-[#47516D] dark:text-[#B9C4DE]">
                  {otpTimer > 0 ? (
                    <span>Resend OTP in ({formatTimer(otpTimer)})</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="text-[#6C3BFF] dark:text-[#00DDF1] hover:underline"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>

                <div className="flex flex-col-reverse sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setStage('email')}
                    className="flex-1 h-12 rounded-[14px] border border-[#6C3BFF]/20 dark:border-white/15 bg-white/70 dark:bg-white/5 text-[#111735] dark:text-white text-sm font-semibold"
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
                <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] text-center">
                  Enter your new workspace password credentials.
                </p>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-new-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]"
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
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#47516D] dark:text-[#B9C4DE]"
                    >
                      {showNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-confirm-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]"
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
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#47516D] dark:text-[#B9C4DE]"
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
              <div className="text-center py-4 space-y-5">
                <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
                  Your password has been updated successfully. You can now sign in with your new credentials.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full zn-auth-btn-primary text-sm font-semibold"
                >
                  Back to Sign In
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
