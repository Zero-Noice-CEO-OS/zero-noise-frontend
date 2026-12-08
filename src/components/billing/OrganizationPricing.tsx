'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Check } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { formatPaise, organizationBilling, organizationPlans, organizationSelectionKey, type OrganizationCycle, type OrganizationPlan } from '@/services/organization-billing'

export const benefits = {
  Team: ['Configurable seats', 'Shared team goals', 'Team execution overview'],
  Enterprise: ['Everything in Team', 'Enterprise Coaching Analytics', 'Cohort performance and CSV export'],
}

export function useOrganizationCatalog() {
  return useQuery({ queryKey: ['organization-plans'], queryFn: organizationBilling.catalog })
}

export function PublicOrganizationCards() {
  const catalog = useOrganizationCatalog()
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {organizationPlans.map((plan) => (
        <article
          key={plan}
          data-zn-surface="pricing"
          className="zn-plan zn-glass-card space-y-4 rounded-[24px] border border-[#6C3BFF]/15 dark:border-white/15 bg-white/80 dark:bg-[#111735]/80 backdrop-blur-xl p-6 text-[#12233b] dark:text-white shadow-sm"
        >
          <h3 className="zn-heading text-lg font-bold">{plan}</h3>
          <p className="text-2xl font-bold">
            {catalog.data ? formatPaise(catalog.data[plan].monthly) : 'Per-seat pricing'}
            {catalog.data && <span className="ml-2 text-xs font-medium">per seat / month, before tax</span>}
          </p>
          <ul className="space-y-2 text-sm">{benefits[plan].map((item) => <li key={item} className="flex items-center gap-2"><Check size={14} />{item}</li>)}</ul>
          <Link className="zn-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white"
            href={'/pricing/' + plan.toLowerCase()}>Configure {plan} <ArrowRight size={14} /></Link>
        </article>
      ))}
    </div>
  )
}

export function PublicOrganizationSelection({ plan }: { plan: OrganizationPlan }) {
  const { user } = useAuth()
  const catalog = useOrganizationCatalog()
  const tier = catalog.data?.[plan]
  const [seats, setSeats] = useState(2)
  const [billingCycle, setCycle] = useState<OrganizationCycle>('monthly')
  const ready = !!tier && Number.isInteger(seats) && seats >= tier.minSeats && seats <= tier.maxSeats
  const selection = { plan, seats, billingCycle }
  const href = user ? '/subscription?orgPlan=' + plan + '&seats=' + seats + '&cycle=' + billingCycle + '#organization-plans' : '/login'
  const inputClass = 'w-full rounded-xl border border-white/20 bg-[#12233b] px-3 py-2 text-white'
  return (
    <div className="space-y-5 rounded-2xl border border-white/15 bg-[#0b182d] p-6 text-white sm:p-8">
      <ul className="space-y-2 text-sm">{benefits[plan].map((item) => <li key={item} className="flex items-center gap-2"><Check size={14} />{item}</li>)}</ul>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm"><span>Team seats</span><input className={inputClass} type="number" min={tier?.minSeats ?? 2} max={tier?.maxSeats} value={seats || ''} onChange={(event) => setSeats(Number(event.target.value))} /></label>
        <label className="space-y-2 text-sm"><span>Billing cycle</span><select className={inputClass} value={billingCycle} onChange={(event) => setCycle(event.target.value as OrganizationCycle)}>
          <option value="monthly">Monthly</option><option value="yearly">Yearly</option>
        </select></label>
      </div>
      <p className="text-xl font-bold">{ready ? formatPaise(tier[billingCycle] * seats) : '—'} <span className="text-sm font-normal">before tax</span></p>
      {catalog.isError && <p role="alert" className="text-sm">Prices are temporarily unavailable. Try refreshing this page.</p>}
      {ready && <Link className="zn-btn-primary inline-flex rounded-xl px-4 py-2 text-sm font-semibold text-white"
        href={href} onClick={() => sessionStorage.setItem(organizationSelectionKey, JSON.stringify(selection))}>
        {user ? 'Continue to team checkout' : 'Sign in to continue'}
      </Link>}
      {!user && <p className="text-sm text-[#A6B0CF]">After signing in, open Subscription to review your saved selection.</p>}
    </div>
  )
}
