'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Check, Users } from 'lucide-react'
import Modal from '@/components/Modal'
import { useAuth } from '@/context/AuthContext'
import { v2Service } from '@/services/v2-service'
import {
  formatPaise, organizationBilling, organizationPlans, organizationSelectionKey,
  type OrganizationCatalog, type OrganizationCheckout, type OrganizationCycle, type OrganizationPayment, type OrganizationSelection,
} from '@/services/organization-billing'
import { benefits, useOrganizationCatalog } from './OrganizationPricing'

const muted = 'text-sm text-[#425b76] dark:text-[#b5c9e2]'
const field = 'zn-app-input w-full px-3 py-2.5 text-sm'
const primary = 'zn-app-btn-primary rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50'
const secondary = 'rounded-xl border border-[#2563d9]/25 px-4 py-2.5 text-sm font-semibold disabled:opacity-50'

type RazorpayResult = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }
type RazorpayClass = new (options: Record<string, unknown>) => { open(): void }

async function razorpay() {
  const browser = window as Window & { Razorpay?: RazorpayClass }
  if (browser.Razorpay) return browser.Razorpay
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve()
    script.onerror = () => { script.remove(); reject(new Error('Could not load Razorpay.')) }
    document.body.appendChild(script)
  })
  if (!browser.Razorpay) throw new Error('Could not load Razorpay.')
  return browser.Razorpay
}

function message(error: unknown) {
  const detail = isAxiosError(error) ? error.response?.data?.message : undefined
  return Array.isArray(detail) ? detail.join(' ') :
    typeof detail === 'string' ? detail :
      error instanceof Error && !isAxiosError(error) ? error.message : 'Unable to complete your request. Try again.'
}

export default function OrganizationPlansSection() {
  const { user } = useAuth()
  const catalog = useOrganizationCatalog()
  const teams = useQuery({ queryKey: ['workspace-tools', user?.id, 'teams'], queryFn: v2Service.teams, enabled: !!user })
  const [teamId, setTeamId] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [intent, setIntent] = useState<Partial<OrganizationSelection> | null>(null)
  const owned = teams.data?.filter((item) => item.role === 'Owner') ?? []
  const selected = owned.find((item) => item.team.id === teamId) ?? owned[0]

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const team = params.get('team')
      if (team) setTeamId(team)
      const saved = sessionStorage.getItem(organizationSelectionKey)
      const plan = params.get('orgPlan')
      const selection = plan ? {
        plan, seats: Number(params.get('seats')), billingCycle: params.get('cycle'),
      } : saved ? JSON.parse(saved) : null
      if (selection?.plan === 'Team' || selection?.plan === 'Enterprise') {
        setIntent({
          plan: selection.plan,
          ...(selection.billingCycle === 'monthly' || selection.billingCycle === 'yearly'
            ? { billingCycle: selection.billingCycle } : {}),
          ...(Number.isInteger(selection.seats) && selection.seats >= 2 ? { seats: selection.seats } : {}),
        })
      }
    } catch {
      // A stale public pricing selection can be replaced in the plan controls.
    }
  }, [])

  async function create(event: FormEvent) {
    event.preventDefault()
    setCreating(true)
    setError('')
    try {
      const team = await v2Service.createTeam(name.trim())
      setName('')
      setTeamId(team.id)
      await teams.refetch()
    } catch (err) {
      setError(message(err))
    } finally {
      setCreating(false)
    }
  }

  return (
    <section id="organization-plans" className="zn-app-card scroll-mt-24 space-y-5 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="zn-app-heading flex items-center gap-2 text-lg font-bold"><Users size={18} /> Team and Enterprise plans</h2>
        <Link href="/enterprise-analytics" className="text-sm font-semibold text-[#2563d9] underline dark:text-[#36d7ff]">Enterprise Coaching Analytics</Link>
      </div>
      <p className={muted}>Choose a plan for a team you own. Each member, including the owner, uses one seat. Plans renew through checkout.</p>
      {!user && <Link href="/login" className="text-sm underline">Sign in to manage team billing</Link>}
      {user && teams.isError && <p role="alert" className={muted}>Could not load your teams. Refresh to try again.</p>}
      {selected && (
        <label className="block max-w-sm space-y-1.5 text-sm">
          <span className="font-semibold">Bill this team</span>
          <select className={field} value={selected.team.id} onChange={(event) => setTeamId(event.target.value)}>
            {owned.map(({ team }) => <option value={team.id} key={team.id}>{team.name}</option>)}
          </select>
        </label>
      )}
      {user && teams.data && !owned.length && (
        <form onSubmit={create} className="flex flex-wrap items-end gap-2">
          <label className="space-y-1.5 text-sm"><span className="font-semibold">Team name</span>
            <input className={field} value={name} onChange={(event) => setName(event.target.value)} maxLength={160} required />
          </label>
          <button className={secondary} disabled={creating || !name.trim()}>Create team</button>
          {error && <p role="alert" className="w-full text-sm text-red-700 dark:text-red-300">{error}</p>}
        </form>
      )}
      {catalog.isError && <p role="alert" className={muted}>Prices are temporarily unavailable. Refresh to try again.</p>}
      {catalog.data && <TeamPlanControls
        key={selected?.team.id ?? 'public'} teamId={selected?.team.id} catalog={catalog.data} intent={intent} />}
    </section>
  )
}

function TeamPlanControls({
  teamId, catalog, intent,
}: { teamId?: string; catalog: OrganizationCatalog; intent: Partial<OrganizationSelection> | null }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const billing = useQuery({
    queryKey: ['organization-billing', user?.id, teamId],
    queryFn: () => organizationBilling.details(teamId ?? ''), enabled: !!teamId && !!user,
  })
  const term = billing.data?.subscription
  const [choice, setChoice] = useState<Partial<OrganizationSelection>>({})
  const [reduction, setReduction] = useState<number>()
  const [checkout, setCheckout] = useState<OrganizationCheckout | null>(null)
  const [payment, setPayment] = useState<OrganizationPayment | null>(null)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const plan = choice.plan ?? intent?.plan ?? term?.plan ?? 'Team'
  const billingCycle = choice.billingCycle ?? intent?.billingCycle ?? term?.billingCycle ?? 'monthly'
  const minimum = Math.max(catalog[plan].minSeats, billing.data?.members ?? 0, billing.data?.active ? term?.seats ?? 0 : 0)
  const defaults = billing.data?.active ? term?.seats : term?.renewalSeats ?? term?.seats
  const seats = choice.seats ?? Math.max(intent?.seats ?? defaults ?? minimum, minimum)
  const same = billing.data?.active && term?.plan === plan && term?.billingCycle === billingCycle && term?.seats === seats
  const renewalSeats = reduction ?? term?.renewalSeats ?? term?.seats ?? 2

  useEffect(() => {
    if (!teamId) return
    try {
      const saved = sessionStorage.getItem('team-checkout:' + teamId)
      if (saved) {
        const parsed: OrganizationPayment = JSON.parse(saved)
        if (parsed.checkoutId && parsed.paymentId && parsed.signature) setPayment(parsed)
      }
    } catch {
      // The server retains the checkout and confirms only the matching captured payment.
    }
  }, [teamId])

  async function execute(action: () => Promise<void>) {
    if (busy) return
    setBusy(true); setFeedback(''); setError('')
    try {
      await action()
    } catch (err) {
      setError(message(err))
    } finally {
      setBusy(false)
    }
  }

  async function finish(confirmation: OrganizationPayment) {
    if (!teamId) return
    const result = await organizationBilling.confirm(teamId, confirmation)
    sessionStorage.removeItem('team-checkout:' + teamId)
    sessionStorage.removeItem(organizationSelectionKey)
    setPayment(null); setCheckout(null)
    await Promise.all([
      billing.refetch(),
      queryClient.invalidateQueries({ queryKey: ['subscription-details'] }),
      queryClient.invalidateQueries({ queryKey: ['enterprise-coaching'] }),
    ])
    setFeedback(result.active ? 'Organization plan updated. Your invoice is in Billing History.'
      : 'Payment recorded. Activation needs review. Keep invoice ' + result.invoice.invoiceNumber + ' for support.')
  }

  async function pay() {
    if (!checkout || !teamId) return
    if (checkout.kind === 'credit') return finish({ checkoutId: checkout.id })
    if (Date.parse(checkout.validUntil) <= Date.now()) {
      setCheckout(null)
      throw new Error('This quote expired. Review a fresh quote.')
    }
    const Razorpay = await razorpay()
    const response = await new Promise<RazorpayResult>((resolve, reject) => {
      new Razorpay({
        key: checkout.key, order_id: checkout.razorpayOrderId, amount: checkout.amount,
        currency: 'INR', name: 'Zero Noise CEO OS', description: 'Organization subscription',
        prefill: { email: user?.email, name: user?.name },
        handler: resolve, modal: { ondismiss: () => reject(new Error('Checkout closed. You can resume the quote.')) },
      }).open()
    })
    if (response.razorpay_order_id !== checkout.razorpayOrderId) throw new Error('The payment did not match this checkout.')
    const confirmation = { checkoutId: checkout.id, paymentId: response.razorpay_payment_id, signature: response.razorpay_signature }
    setPayment(confirmation)
    sessionStorage.setItem('team-checkout:' + teamId, JSON.stringify(confirmation))
    await finish(confirmation)
  }

  return (
    <div className="space-y-4">
      {teamId && billing.isError && <p role="alert" className={muted}>Could not load team billing. Refresh to try again.</p>}
      {term && <p className={muted}>
        {billing.data?.active ? term.plan + ' active' : term.plan + ' expired'} · {billing.data?.members} of {term.seats} seats in use · {new Date(term.expiresAt).toLocaleDateString()}
        {term.renewalSeats !== null && ' · ' + term.renewalSeats + ' seats planned for renewal'}
      </p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {organizationPlans.map((name) => (
          <button type="button" key={name} aria-pressed={plan === name} onClick={() => setChoice({ ...choice, plan: name })}
            className={'rounded-xl border p-4 text-left ' + (plan === name ? 'border-[#2563d9] bg-[#2563d9]/8' : 'border-[#2563d9]/20')}>
            <span className="block font-bold">{name}</span>
            <span className="my-2 block text-lg font-semibold">{formatPaise(catalog[name][billingCycle])} <span className="text-xs font-normal">per seat / {billingCycle === 'monthly' ? 'month' : 'year'}</span></span>
            <span className="space-y-1 text-sm">{benefits[name].map((item) => <span key={item} className="flex items-center gap-2"><Check size={13} />{item}</span>)}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm"><span className="font-semibold">Billing cycle</span>
          <select className={field} value={billingCycle} onChange={(event) => setChoice({ ...choice, billingCycle: event.target.value as OrganizationCycle })}>
            <option value="monthly">Monthly</option><option value="yearly">Yearly</option>
          </select>
        </label>
        <label className="space-y-1.5 text-sm"><span className="font-semibold">Seats</span>
          <input type="number" className={field} min={minimum} max={catalog[plan].maxSeats} value={seats || ''} onChange={(event) => setChoice({ ...choice, seats: Number(event.target.value) })} />
        </label>
      </div>
      {!payment && <button type="button" className={primary} disabled={!teamId || !billing.data || busy || same || seats < minimum || seats > catalog[plan].maxSeats || !Number.isInteger(seats)}
        onClick={() => void execute(async () => {
          if (!teamId) return
          setCheckout(await organizationBilling.checkout(teamId, { plan, billingCycle, seats }))
        })}>{same ? 'Current plan and seats' : busy ? 'Preparing…' : 'Review checkout'}</button>}
      {payment && !checkout && <button type="button" className={primary} disabled={busy} onClick={() => void execute(() => finish(payment))}>Retry payment confirmation</button>}
      {term && billing.data?.active && (
        <form className="flex flex-wrap items-end gap-2 border-t border-[#2563d9]/15 pt-4" onSubmit={(event) => {
          event.preventDefault()
          if (!teamId) return
          void execute(async () => {
            await organizationBilling.renewalSeats(teamId, renewalSeats)
            setReduction(undefined)
            await billing.refetch()
            setFeedback('Renewal seat count saved.')
          })
        }}>
          <label className="space-y-1.5 text-sm"><span className="font-semibold">Seats at renewal</span>
            <input className={field} type="number" min={Math.max(catalog[term.plan].minSeats, billing.data.members)} max={term.seats} value={renewalSeats || ''} onChange={(event) => setReduction(Number(event.target.value))} />
          </label>
          <button className={secondary} disabled={busy || !!payment || renewalSeats === (term.renewalSeats ?? term.seats)}>Save renewal seats</button>
          <Link className="p-2 text-sm underline" href="/workspace-tools">Manage team members</Link>
        </form>
      )}
      {feedback && <p role="status" className={muted}>{feedback}</p>}
      {error && !checkout && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
      <Modal open={!!checkout} onClose={() => { if (!busy) setCheckout(null) }} title="Review organization checkout">
        {checkout && <div className="space-y-3">
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt>Plan and seats</dt><dd>{plan} · {seats} seats</dd>
            <dt>Subtotal</dt><dd>{formatPaise(checkout.subtotal)}</dd>
            <dt>Unused plan credit</dt><dd>{formatPaise(checkout.credit)}</dd>
            <dt>Tax</dt><dd>{formatPaise(checkout.tax)}</dd>
            <dt className="font-bold">Total due</dt><dd className="font-bold">{formatPaise(checkout.amount)}</dd>
            <dt>Term ends</dt><dd>{new Date(checkout.periodEnd).toLocaleDateString()}</dd>
          </dl>
          {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
          <button className={primary} disabled={busy} onClick={() => void execute(() => payment ? finish(payment) : pay())}>
            {busy ? 'Working…' : payment ? 'Retry confirmation' : checkout.kind === 'credit' ? 'Activate plan' : 'Pay with Razorpay'}
          </button>
        </div>}
      </Modal>
    </div>
  )
}
