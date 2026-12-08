'use client'

import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useProfile } from '@/hooks/useUser'
import { subscriptionService } from '@/services/subscription-service'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Check,
  CreditCard,
  Download,
  Info,
  AlertCircle,
  Sparkles,
  ClipboardCheck,
  Timer,
  Crown,
  Calendar,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import Modal from '@/components/Modal'
import OrganizationPlansSection from '@/components/billing/OrganizationPlansSection'
import { downloadBillingFile, organizationBilling } from '@/services/organization-billing'

const PRICING_TIERS = [
  {
    name: 'Free',
    price: 0,
    cycle: 'lifetime',
    desc: 'Automatically assigned to every newly registered user.',
    features: [
      'Dashboard & Daily Logs',
      'Activity Tracking',
      'Weekly Reviews',
      '5 AI prompts / day',
      '5 Active Goals',
    ],
  },
  {
    name: 'Starter',
    price: 499,
    cycle: 'monthly',
    desc: 'For early-stage founders beginning to track metrics.',
    features: [
      'Everything in Free',
      'Unlimited Goals & Activities',
      'Unlimited Deep Work tracking',
      '20 AI prompts / day',
      'Email Support',
    ],
  },
  {
    name: 'Founder Pro',
    price: 4899,
    cycle: 'yearly',
    desc: 'Best Value for Growing Founders',
    features: [
      'Everything in Starter',
      'Unlimited AI prompts',
      'Capability Engine',
      'AI Chat History & Reports',
      'Priority Support',
    ],
  },
  {
    name: 'Founder Elite',
    price: 18999,
    cycle: '6-years',
    desc: 'For High-Performance Leaders',
    features: [
      'Everything in Pro',
      'Premium Analytics',
      'Priority AI Queue',
      'Early-Access Features',
      'Exclusive Community',
    ],
  },
  {
    name: 'Lifetime Founder',
    price: 32999,
    cycle: 'lifetime',
    desc: 'Pay Once. Own Forever.',
    features: [
      'Everything in Elite',
      'Lifetime Access',
      'No Recurring Payments',
      'All Future Updates',
      'VIP Support',
    ],
  },
]

export default function SubscriptionPage() {
  const queryClient = useQueryClient()
  const profileQuery = useProfile()

  const subQuery = useQuery({
    queryKey: ['subscription-details'],
    queryFn: () => subscriptionService.getDetails(),
  })

  const subDetails = subQuery.data || null

  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [viewPlanOpen, setViewPlanOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<(typeof PRICING_TIERS)[number] | null>(null)
  const [autoRenew, setAutoRenew] = useState(true)
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)
  const [upgradePriceDetails, setUpgradePriceDetails] = useState<any>(null)
  const [toast, setToast] = useState(false)
  const [toastMsg, setToastMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (subDetails?.subscription) {
      setAutoRenew(Boolean(subDetails.subscription.autoRenew))
    }
  }, [subDetails])

  const name = profileQuery.data?.name || ''
  const email = profileQuery.data?.email || ''
  const mobileNumber = (profileQuery.data as any)?.mobileNumber || ''

  const isLocalDev =
    process.env.NODE_ENV === 'development' &&
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')

  const refreshSubscription = async () => {
    await queryClient.invalidateQueries({ queryKey: ['subscription-details'] })
    await subQuery.refetch()
  }

  const showToast = (msg: string) => {
    setToastMsg(msg)
    setToast(true)
    setTimeout(() => setToast(false), 3000)
  }

  async function downloadInvoice(id: string, number: string) {
    try {
      downloadBillingFile(await organizationBilling.invoice(id), number + '.html')
    } catch {
      showToast('Unable to download this invoice. Try again.')
    }
  }

  const initiatePurchaseFlow = async (tier: (typeof PRICING_TIERS)[number]) => {
    setSelectedPlan(tier)
    setErrorMsg('')
    setUpgradePriceDetails(null)

    if (tier.name === 'Free') {
      setPaymentLoading(true)
      try {
        await subscriptionService.purchase({
          planName: 'Free',
          billingCycle: 'lifetime',
          name: name || 'Founder',
          email: email || 'co@zeronoise.co',
          mobileNumber: 'N/A',
          autoRenew: false,
          method: 'cod',
        })
        showToast('Free Plan activated successfully!')
        await refreshSubscription()
      } catch (err: any) {
        setErrorMsg(err.response?.data?.message || 'Activation failed')
      } finally {
        setPaymentLoading(false)
      }
      return
    }

    const isUpgrade =
      subDetails?.subscription?.status === 'active' && subDetails.subscription.plan !== 'Free'
    if (isUpgrade) {
      setPaymentLoading(true)
      try {
        const upgradeDetails = await subscriptionService.calculateUpgrade({
          planName: tier.name,
          billingCycle: tier.cycle,
        })
        setUpgradePriceDetails(upgradeDetails)
        setCheckoutOpen(true)
      } catch (err: any) {
        setErrorMsg(err.response?.data?.message || 'Failed to calculate upgrade price')
      } finally {
        setPaymentLoading(false)
      }
    } else {
      setCheckoutOpen(true)
    }
  }

  const handleCodPayment = async () => {
    if (!selectedPlan || !isLocalDev || paymentLoading) return
    setPaymentLoading(true)
    setErrorMsg('')
    try {
      await subscriptionService.purchase({
        planName: selectedPlan.name,
        billingCycle: selectedPlan.cycle,
        name: name || 'Valued Founder',
        email: email || 'co@zeronoise.co',
        mobileNumber: mobileNumber || '0000000000',
        autoRenew,
        method: 'cod',
      })
      setCheckoutOpen(false)
      showToast('Subscription activated successfully via COD!')
      await refreshSubscription()
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'COD Activation failed')
    } finally {
      setPaymentLoading(false)
    }
  }

  const handleRazorpayPayment = async () => {
    if (!selectedPlan || paymentLoading) return
    setPaymentLoading(true)
    setErrorMsg('')

    const amountToCharge = upgradePriceDetails
      ? upgradePriceDetails.amountDue
      : selectedPlan.price

    const loadScript = () =>
      new Promise<boolean>((resolve) => {
        const script = document.createElement('script')
        script.src = 'https://checkout.razorpay.com/v1/checkout.js'
        script.onload = () => resolve(true)
        script.onerror = () => resolve(false)
        document.body.appendChild(script)
      })

    const scriptLoaded = await loadScript()
    if (!scriptLoaded) {
      setErrorMsg('Razorpay SDK failed to load. Are you connected to the internet?')
      setPaymentLoading(false)
      return
    }

    try {
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: amountToCharge * 100,
        currency: 'INR',
        name: 'Zero Noise CEO OS',
        description: `Upgrade to ${selectedPlan.name}`,
        handler: async (response: any) => {
          setPaymentLoading(true)
          try {
            await subscriptionService.purchase({
              planName: selectedPlan.name,
              billingCycle: selectedPlan.cycle,
              name: name || 'Founder',
              email: email || 'founder@zeronoise.co',
              mobileNumber: mobileNumber || '9999999999',
              autoRenew,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              method: 'razorpay',
            })
            setCheckoutOpen(false)
            showToast('Razorpay payment verified & plan active!')
            await refreshSubscription()
          } catch (err: any) {
            setErrorMsg(err.response?.data?.message || 'Payment verification failed')
          } finally {
            setPaymentLoading(false)
          }
        },
        prefill: {
          name,
          email,
          contact: mobileNumber,
        },
        theme: {
          color: '#2563d9',
        },
      }
      const rzp = new (window as any).Razorpay(options)
      rzp.open()
    } catch (err: any) {
      setErrorMsg(err.message || 'Razorpay initiation failed')
    } finally {
      setPaymentLoading(false)
    }
  }

  const handleToggleAutoRenew = async (checked: boolean) => {
    try {
      await subscriptionService.toggleAutoRenew(checked)
      setAutoRenew(checked)
      showToast(checked ? 'Auto renewal enabled!' : 'Auto renewal disabled!')
      await refreshSubscription()
    } catch (e) {
      console.error(e)
      showToast('Failed to update auto renewal status.')
    }
  }

  const handleCancelSubscription = async () => {
    setCancelLoading(true)
    try {
      await subscriptionService.cancel()
      setCancelOpen(false)
      showToast('Subscription cancelled.')
      await refreshSubscription()
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to cancel subscription.')
    } finally {
      setCancelLoading(false)
    }
  }

  const getPlanLimitLabel = (plan: string) => {
    switch (plan) {
      case 'Free':
        return { goals: '5 active goals', reports: 'Not included' }
      case 'Starter':
        return { goals: 'Unlimited active goals', reports: 'Weekly logs only' }
      default:
        return {
          goals: 'Unlimited active goals',
          reports: 'Advanced reports included',
        }
    }
  }

  const activePlan = subDetails?.subscription?.plan || 'Free'
  const planLimits = getPlanLimitLabel(activePlan)
  // Same numbers the AI Coach page shows (both come from the backend's daily AI usage)
  const aiUsed = subDetails?.usage?.aiRequests ?? 0
  const aiLimit = subDetails?.usage?.aiRequestLimit ?? '—'
  const activeGoals = subDetails?.usage?.activeGoals ?? 0
  const isUnlimitedDuration = activePlan === 'Free' || activePlan === 'Lifetime Founder'
  const expiresAt = subDetails?.subscription?.expiresAt
  const remainingDays =
    !isUnlimitedDuration && expiresAt
      ? Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : null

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
            <Crown size={22} />
          </div>
          <div>
            <h1
              className="zn-app-heading font-bold text-[#12233b] dark:text-[#f4f9ff] leading-tight"
              style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)' }}
            >
              Subscription Management
            </h1>
            <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
              Manage your active plan, usage limits, renewals, and billing history.
            </p>
          </div>
        </div>
      </div>

      {/* Loading / Error State for Subscription */}
      {subQuery.isLoading ? (
        <div className="zn-app-card p-10 flex flex-col items-center justify-center min-h-[180px]">
          <div className="w-8 h-8 border-4 border-[#2563d9]/20 border-t-[#2563d9] rounded-full animate-spin" />
          <p className="text-xs font-bold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2] mt-3">
            Loading billing information...
          </p>
        </div>
      ) : subQuery.isError ? (
        <div className="zn-app-card p-8 text-center space-y-3">
          <AlertCircle size={28} className="text-red-500 mx-auto" />
          <p className="text-sm font-bold text-[#12233b] dark:text-white">
            Unable to load billing data
          </p>
          <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
            Something went wrong while fetching your subscription details.
          </p>
          <button
            type="button"
            onClick={() => subQuery.refetch()}
            className="px-4 py-2 zn-app-btn-primary text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RefreshCw size={13} /> Retry
          </button>
        </div>
      ) : (
        subDetails?.subscription && (
          <>
            {/* 1. Current Plan Overview */}
            <div className="zn-app-card-neon p-6 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-4 space-y-1.5">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#425b76] dark:text-[#b5c9e2]">
                  Current Plan
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#2563d9] dark:text-[#36d7ff]">
                    {activePlan}
                  </h2>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#36d7ff]/15 text-[#087b94] dark:text-[#36d7ff] uppercase tracking-wider font-bold">
                    {subDetails.subscription.status}
                  </span>
                </div>
              </div>

              <div className="md:col-span-2 space-y-1">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#425b76] dark:text-[#b5c9e2]">
                  Plan Cycle
                </span>
                <p className="text-sm font-bold capitalize text-[#12233b] dark:text-white">
                  {subDetails.subscription.billingCycle || 'Lifetime'}
                </p>
              </div>

              <div className="md:col-span-3 space-y-1">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#425b76] dark:text-[#b5c9e2]">
                  {isUnlimitedDuration ? 'Validity' : 'Next Renewal / Expiration'}
                </span>
                <p className="text-sm font-bold text-[#12233b] dark:text-white flex items-center gap-1.5">
                  <Calendar size={14} className="text-[#2563d9] dark:text-[#36d7ff]" />
                  {isUnlimitedDuration
                    ? activePlan === 'Lifetime Founder'
                      ? 'Lifetime Access'
                      : 'No Expiration'
                    : expiresAt
                      ? new Date(expiresAt).toLocaleDateString()
                      : 'Active'}
                </p>
                {remainingDays !== null && (
                  <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
                    Remaining: {remainingDays} days
                  </p>
                )}
              </div>

              <div className="md:col-span-3 flex flex-wrap md:justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setViewPlanOpen(true)}
                  className="px-4 py-2.5 zn-app-btn-primary text-xs font-semibold inline-flex items-center gap-1.5 shadow-md"
                >
                  <Info size={14} /> View Plan Details
                </button>
              </div>
            </div>

            {/* 2. Usage & Limits Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="zn-app-card p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#2563d9]/12 text-[#2563d9] dark:text-[#72a7ff] flex items-center justify-center shrink-0">
                  <Sparkles size={20} />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                    AI Coach Prompts
                  </p>
                  <p className="zn-app-heading text-lg font-bold text-[#12233b] dark:text-white">
                    {aiUsed} / {aiLimit} used today
                  </p>
                  <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
                    Limit: {aiLimit} prompts / day
                  </p>
                </div>
              </div>

              <div className="zn-app-card p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#36d7ff]/12 text-[#087b94] dark:text-[#36d7ff] flex items-center justify-center shrink-0">
                  <Timer size={20} />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                    Deep Work Sessions
                  </p>
                  <p className="zn-app-heading text-lg font-bold text-[#12233b] dark:text-white">
                    {subDetails.usage?.deepWorkHours ?? 0} tracked
                  </p>
                  <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">Limit: Unlimited</p>
                </div>
              </div>

              <div className="zn-app-card p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#4f7cff]/12 text-[#4f7cff] dark:text-[#36d7ff] flex items-center justify-center shrink-0">
                  <ClipboardCheck size={20} />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                    Goals &amp; Reports
                  </p>
                  <p className="zn-app-heading text-lg font-bold text-[#12233b] dark:text-white">
                    {activeGoals} active {activeGoals === 1 ? 'goal' : 'goals'}
                  </p>
                  <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
                    Plan: {planLimits.goals} &middot; Reports: {planLimits.reports}
                  </p>
                </div>
              </div>
            </div>
          </>
        )
      )}

      {/* 3. Available Subscription Tiers */}
      <div className="space-y-4">
        <h2 className="zn-app-heading text-base font-bold text-[#12233b] dark:text-white uppercase tracking-wider">
          Available Subscription Tiers
        </h2>

        <div className="zn-subscription-deck">
          {PRICING_TIERS.map((tier) => {
            const isActive = activePlan === tier.name
            return (
              <div
                key={tier.name}
                data-active={isActive || undefined}
                className={`zn-plan-tile rounded-[22px] p-5 sm:p-6 flex flex-col justify-between relative transition-all ${
                  isActive ? 'zn-app-card-neon' : 'zn-app-card zn-app-card-interactive'
                }`}
              >
                {isActive && (
                  <span className="absolute -top-3 right-4 zn-app-btn-primary text-[10px] px-3 py-0.5 !rounded-full uppercase tracking-wider font-bold shadow-sm">
                    Active Plan
                  </span>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="zn-app-heading text-sm font-bold text-[#12233b] dark:text-white uppercase tracking-wide">
                      {tier.name}
                    </h3>
                    <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] mt-1 leading-relaxed min-h-[34px]">
                      {tier.desc}
                    </p>
                  </div>

                  <div className="zn-plan-price flex flex-wrap items-baseline gap-1">
                    <span className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#12233b] dark:text-white">
                      ₹{tier.price.toLocaleString()}
                    </span>
                    <span className="text-xs text-[#425b76] dark:text-[#b5c9e2] font-semibold">
                      /
                      {tier.cycle === 'lifetime'
                        ? 'once'
                        : tier.cycle === 'yearly'
                          ? 'yr'
                          : tier.cycle === '6-years'
                            ? '6 yrs'
                            : 'mo'}
                    </span>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-[#2563d9]/10 dark:border-white/10">
                    {tier.features.map((f) => (
                      <div
                        key={f}
                        className="flex items-start gap-2 text-xs text-[#425b76] dark:text-[#b5c9e2]"
                      >
                        <Check
                          size={13}
                          className="text-[#2563d9] dark:text-[#36d7ff] shrink-0 mt-0.5"
                        />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-[#2563d9]/10 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => initiatePurchaseFlow(tier)}
                    disabled={isActive || paymentLoading}
                    className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#e7eff9] dark:bg-white/8 text-[#425b76] dark:text-[#b5c9e2] cursor-not-allowed'
                        : 'zn-app-btn-primary shadow-sm'
                    }`}
                  >
                    {isActive ? 'Current Plan' : 'Select Plan'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <OrganizationPlansSection />

      {/* 4. Billing History & Invoices */}
      <div className="zn-app-card p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="zn-app-heading text-base font-bold text-[#12233b] dark:text-white flex items-center gap-2">
            <Download size={16} className="text-[#2563d9] dark:text-[#36d7ff]" />
            Invoices &amp; Billing History
          </h2>
        </div>

        {!subDetails?.invoices || subDetails.invoices.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-sm font-semibold text-[#12233b] dark:text-white">
              No payment records found
            </p>
            <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
              Your past invoices and payment details will appear here once a transaction is completed.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto" tabIndex={0} role="region" aria-label="Invoices and billing history table">
              <table className="w-full text-left text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                <thead>
                  <tr className="border-b border-[#2563d9]/15 dark:border-white/10 text-[11px] uppercase font-bold">
                    <th className="py-3 pr-4">Invoice No</th>
                    <th className="py-3 pr-4">Plan</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {subDetails.invoices.map((inv) => {
                    const st = (inv.status || '').toLowerCase()
                    const statusStyle =
                      st === 'paid' || st === 'succeeded' || st === 'active'
                        ? 'bg-[#36d7ff]/12 text-[#087b94] dark:text-[#36d7ff]'
                        : st === 'failed'
                          ? 'bg-red-500/12 text-red-500'
                          : 'bg-amber-500/12 text-amber-600 dark:text-amber-400'
                    return (
                      <tr
                        key={inv.id}
                        className="border-b border-[#2563d9]/10 dark:border-white/8 last:border-0"
                      >
                        <td className="py-3.5 pr-4 font-bold text-[#12233b] dark:text-white">
                          {inv.invoiceNumber}
                        </td>
                        <td className="py-3.5 pr-4">{inv.planName}{inv.teamName && <span className="block text-xs">{inv.teamName} · {inv.seatCount} seats</span>}</td>
                        <td className="py-3.5 pr-4 font-bold text-[#12233b] dark:text-white">
                          ₹{(inv.amountPaid / 100).toLocaleString()}
                        </td>
                        <td className="py-3.5 pr-4">
                          {new Date(inv.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 pr-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${statusStyle}`}
                          >
                            {inv.status === 'needs_review' ? 'Activation pending review' : inv.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => void downloadInvoice(inv.id, inv.invoiceNumber)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#2563d9] dark:text-[#36d7ff] hover:underline"
                          >
                            <Download size={13} /> Download
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Invoice Cards */}
            <div className="md:hidden space-y-3">
              {subDetails.invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="p-4 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#12233b] dark:text-white">
                      {inv.invoiceNumber}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#36d7ff]/12 text-[#087b94] dark:text-[#36d7ff]">
                      {inv.status === 'needs_review' ? 'Activation pending review' : inv.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#425b76] dark:text-[#b5c9e2]">
                    <span>{inv.planName}{inv.teamName && <span className="block">{inv.teamName} · {inv.seatCount} seats</span>}</span>
                    <span className="font-bold text-[#12233b] dark:text-white">
                      ₹{(inv.amountPaid / 100).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#2563d9]/10 dark:border-white/10 text-xs">
                    <span className="text-[#425b76] dark:text-[#b5c9e2]">
                      {new Date(inv.createdAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => void downloadInvoice(inv.id, inv.invoiceNumber)}
                      className="font-bold text-[#2563d9] dark:text-[#36d7ff] inline-flex items-center gap-1"
                    >
                      <Download size={12} /> Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Active Plan Details Modal */}
      <Modal open={viewPlanOpen} onClose={() => setViewPlanOpen(false)} title="Active Plan Details" size="wide">
        <div className="space-y-5 max-h-[75vh] overflow-y-auto pr-1">
          <div className="flex justify-between items-start pb-4 border-b border-[#2563d9]/12 dark:border-white/10">
            <div>
              <span className="text-[11px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
                Current Subscription
              </span>
              <h3 className="zn-app-heading text-xl font-bold text-[#2563d9] dark:text-[#36d7ff]">
                {activePlan}
              </h3>
            </div>
            <div className="text-right">
              <span className="text-[11px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
                Billing Cycle
              </span>
              <p className="text-sm font-bold capitalize text-[#12233b] dark:text-white">
                {subDetails?.subscription?.billingCycle || 'N/A'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#2563d9]/12 text-[#2563d9] dark:text-[#36d7ff]">
                <Sparkles size={17} />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
                  AI Coach Prompts
                </span>
                <p className="text-xs font-bold text-[#12233b] dark:text-white mt-0.5">
                  {aiUsed} / {aiLimit} Used today
                </p>
                <p className="text-[11px] text-[#425b76] dark:text-[#b5c9e2]">
                  Limit: {aiLimit} prompts / day
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#36d7ff]/12 text-[#087b94] dark:text-[#36d7ff]">
                <Timer size={17} />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
                  Deep Work Sessions
                </span>
                <p className="text-xs font-bold text-[#12233b] dark:text-white mt-0.5">
                  {subDetails?.usage?.deepWorkHours ?? 0} Sessions tracked
                </p>
                <p className="text-[11px] text-[#425b76] dark:text-[#b5c9e2]">Limit: Unlimited</p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10 space-y-2">
            <h4 className="text-xs font-bold text-[#12233b] dark:text-white flex items-center gap-1.5">
              <ClipboardCheck size={14} className="text-[#2563d9] dark:text-[#36d7ff]" /> Plan
              Entitlements
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#425b76] dark:text-[#b5c9e2]">
              <p>
                Active Goals:{' '}
                <strong className="text-[#12233b] dark:text-white">{activeGoals}</strong> (plan:{' '}
                {planLimits.goals})
              </p>
              <p>
                Reports:{' '}
                <strong className="text-[#12233b] dark:text-white">{planLimits.reports}</strong>
              </p>
            </div>
          </div>

          {!isUnlimitedDuration && expiresAt && (
            <div className="flex items-center justify-between py-3 border-t border-[#2563d9]/10 dark:border-white/10">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-[#12233b] dark:text-white">Auto-renew plan</p>
                <p className="text-[11px] text-[#425b76] dark:text-[#b5c9e2]">
                  Extend validity automatically at next cycle.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRenew}
                  onChange={(e) => handleToggleAutoRenew(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-[#e7eff9] dark:bg-white/15 rounded-full peer-checked:bg-[#2563d9] after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
              </label>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#2563d9]/10 dark:border-white/10">
            {!isUnlimitedDuration && subDetails?.subscription?.status === 'active' ? (
              <button
                type="button"
                onClick={() => {
                  setViewPlanOpen(false)
                  setCancelOpen(true)
                }}
                className="text-xs font-semibold text-red-500 hover:underline inline-flex items-center gap-1"
              >
                <XCircle size={13} /> Cancel Subscription
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => setViewPlanOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* Cancel Subscription Confirmation Modal */}
      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancel Subscription" size="compact" tone="danger">
        <div className="space-y-5">
          <p className="text-sm text-[#425b76] dark:text-[#b5c9e2] leading-relaxed">
            Are you sure you want to cancel your <strong className="text-[#12233b] dark:text-white">{activePlan}</strong> subscription?
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCancelOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
            >
              Keep Subscription
            </button>
            <button
              type="button"
              onClick={handleCancelSubscription}
              disabled={cancelLoading}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-50"
            >
              {cancelLoading ? 'Cancelling...' : 'Cancel Subscription'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Payment Confirmation Modal */}
      <Modal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        title="Confirm Payment Details"
        size="wide"
      >
        <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          {errorMsg && (
            <div className="p-3 text-xs rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 font-semibold">
              {errorMsg}
            </div>
          )}

          {selectedPlan && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
                    Selected Plan
                  </span>
                  <p className="zn-app-heading text-sm font-bold text-[#12233b] dark:text-white mt-0.5">
                    {selectedPlan.name}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
                    Billing Cycle
                  </span>
                  <p className="text-sm font-bold text-[#12233b] dark:text-white uppercase mt-0.5">
                    {selectedPlan.cycle}
                  </p>
                </div>
                <div className="col-span-2 border-t border-[#2563d9]/10 dark:border-white/10 pt-3 flex justify-between items-baseline">
                  <span className="text-xs font-bold text-[#425b76] dark:text-[#b5c9e2]">
                    Total Payable
                  </span>
                  <p className="zn-app-heading text-xl font-bold text-[#2563d9] dark:text-[#36d7ff]">
                    ₹
                    {(upgradePriceDetails
                      ? upgradePriceDetails.amountDue
                      : selectedPlan.price
                    ).toLocaleString()}
                  </p>
                </div>
              </div>

              {upgradePriceDetails && (
                <div className="bg-[#36d7ff]/10 border border-[#36d7ff]/25 rounded-xl p-3 text-xs text-[#425b76] dark:text-[#b5c9e2] space-y-1">
                  <p className="font-bold text-[#12233b] dark:text-white flex items-center gap-1.5">
                    <Info size={13} className="text-[#36d7ff]" /> Prorated Upgrade Credit Applied
                  </p>
                  <p>
                    Remaining credit from old plan:{' '}
                    <strong className="text-[#12233b] dark:text-white">
                      ₹{upgradePriceDetails.prorationCredit}
                    </strong>
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between py-2 border-b border-[#2563d9]/10 dark:border-white/10">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-[#12233b] dark:text-white">
                    Auto-renew subscription
                  </p>
                  <p className="text-[11px] text-[#425b76] dark:text-[#b5c9e2]">
                    Automatically charge and extend plan validity.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoRenew}
                    onChange={() => setAutoRenew(!autoRenew)}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-[#e7eff9] dark:bg-white/15 rounded-full peer-checked:bg-[#2563d9] after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
                </label>
              </div>

              {/* Local Development-Only Bypass */}
              {isLocalDev && (
                <div className="p-3.5 bg-amber-500/10 border border-amber-500/25 rounded-xl space-y-2">
                  <p className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <AlertCircle size={13} /> Local Development Mode Active
                  </p>
                  <button
                    type="button"
                    disabled={paymentLoading}
                    onClick={handleCodPayment}
                    className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-colors"
                  >
                    {paymentLoading ? 'Activating COD...' : 'Bypass with Cash on Delivery'}
                  </button>
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="sm:w-32 py-3 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRazorpayPayment}
                  disabled={paymentLoading}
                  className="flex-1 py-3 zn-app-btn-primary text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                >
                  {paymentLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin" />
                      Processing Checkout...
                    </>
                  ) : (
                    <>
                      <CreditCard size={15} /> Pay securely with Razorpay
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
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
