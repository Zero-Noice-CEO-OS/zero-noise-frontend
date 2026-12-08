'use client'

import { ActionLink } from './HomeAction'
import { SceneSlot } from './HomeEnvironment'
import { Check, ArrowRight, Sparkles } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { RevealSection } from './HomeMotion'
import { PublicOrganizationCards } from '@/components/billing/OrganizationPricing'

interface Plan {
  name: string
  slug: string
  price: number
  cycle: string
  tag?: string
  desc: string
  features: string[]
}

const PRICING_PLANS: Plan[] = [
  {
    name: 'Free',
    slug: 'free',
    price: 0,
    cycle: 'forever',
    desc: 'Automatically assigned to new registrations.',
    features: [
      'Dashboard',
      'Daily Logs',
      'Activity Tracking',
      'Weekly Reviews',
      '5 AI prompts / day',
      '5 Active Goals',
    ],
  },
  {
    name: 'Starter',
    slug: 'starter',
    price: 499,
    cycle: 'month',
    desc: 'For early-stage founders beginning to track metrics.',
    features: [
      'Everything in Free',
      'Unlimited Goals',
      'Unlimited Activities',
      'Unlimited Deep Work',
      '20 AI prompts / day',
      'Email Support',
    ],
  },
  {
    name: 'Founder Pro',
    slug: 'founder-pro',
    price: 4899,
    cycle: 'year',
    tag: 'Best Value',
    desc: 'Best Value for Growing Founders',
    features: [
      'Everything in Starter',
      'Unlimited AI prompts',
      'Capability Engine',
      'AI Chat History',
      'Monthly Reviews',
      'Advanced Reports',
      'Priority Support',
    ],
  },
  {
    name: 'Founder Elite',
    slug: 'founder-elite',
    price: 18999,
    cycle: '6 years',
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
    slug: 'lifetime-founder',
    price: 32999,
    cycle: 'once',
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

export default function HomePricing() {
  const { user } = useAuth()

  return (
    <section id="pricing" className="zn-pricing zn-chapter relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12">
      <SceneSlot name="pricing" className="zn-gallery-marker" />
      <div className="max-w-[1400px] mx-auto space-y-12">
        <RevealSection className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#6C3BFF] dark:text-[#00DDF1]">
            Simple, Transparent Pricing
          </span>
          <h2
            className="zn-heading font-bold text-[#111735] dark:text-[#F8FAFF]"
            style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)' }}
          >
            Choose Your <span className="zn-text-gradient-violet">Executive</span> Plan
          </h2>
          <p className="text-sm sm:text-base text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
            Start free in seconds, or unlock unlimited AI coaching, capability benchmarks, and priority support as you scale.
          </p>
        </RevealSection>

        <div className="zn-plan-bays" data-zn-pricing-bays>
          {PRICING_PLANS.map((plan, index) => (
            <div key={plan.slug} className="zn-plan-bay" data-zn-mount>
              <article className="zn-plan" data-zn-mounted-content="pricing" data-zn-bay={index} data-featured={Boolean(plan.tag)}>
                <div className="zn-plan-identity">
                  {plan.tag && <p className="zn-plan-label"><Sparkles size={13} /> {plan.tag}</p>}
                  <h3 className="zn-heading">{plan.name}</h3>
                  <p>{plan.desc}</p>
                </div>
                <p className="zn-plan-price"><strong>₹{plan.price.toLocaleString()}</strong><span>/{plan.cycle}</span></p>
                <ul className="zn-plan-features">
                  {plan.features.map((feat) => (
                    <li key={feat}><Check size={15} aria-hidden="true" /> {feat}</li>
                  ))}
                </ul>
                <div className="zn-plan-actions">
                  <ActionLink href={user ? '/subscription' : '/login'} variant={plan.tag ? 'primary' : 'secondary'} icon={<ArrowRight size={15} />}>
                    Get Started
                  </ActionLink>
                  <ActionLink href={`/pricing/${plan.slug}`} variant="quiet" size="compact">
                    View Details
                  </ActionLink>
                </div>
              </article>
            </div>
          ))}
        </div>
        <PublicOrganizationCards />
      </div>
    </section>
  )
}
