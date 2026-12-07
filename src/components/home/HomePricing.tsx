'use client'

import Link from 'next/link'
import { Check, ArrowRight, Sparkles } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { RevealSection, StaggerGrid, StaggerItem } from './HomeMotion'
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
    <section id="pricing" className="relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12">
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

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 lg:gap-6 items-stretch">
          {PRICING_PLANS.map((plan) => {
            const featured = Boolean(plan.tag)
            return (
              <StaggerItem key={plan.slug} className="h-full">
                <div
                  className={`h-full rounded-[24px] p-6 flex flex-col justify-between relative transition-all duration-200 ${
                    featured
                      ? 'zn-neon-card ring-1 ring-[#6C3BFF]/30 dark:ring-[#00DDF1]/40'
                      : 'zn-glass-card'
                  }`}
                >
                  {plan.tag && (
                    <span className="absolute -top-3 right-5 inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-white zn-btn-primary shadow-md">
                      <Sparkles size={10} /> {plan.tag}
                    </span>
                  )}

                  <div className="space-y-4">
                    <div>
                      <h3 className="zn-heading text-base font-bold uppercase tracking-wide text-[#111735] dark:text-white">
                        {plan.name}
                      </h3>
                      <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] mt-1.5 leading-relaxed min-h-[34px]">
                        {plan.desc}
                      </p>
                    </div>

                    <div className="flex items-baseline gap-1">
                      <span className="zn-heading text-3xl font-bold text-[#111735] dark:text-white">
                        ₹{plan.price.toLocaleString()}
                      </span>
                      <span className="text-xs font-semibold text-[#47516D] dark:text-[#B9C4DE]">
                        /{plan.cycle}
                      </span>
                    </div>

                    <div className="h-px bg-[#6C3BFF]/12 dark:bg-white/10" />

                    <ul className="space-y-2.5 text-xs text-[#47516D] dark:text-[#B9C4DE] font-medium">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check
                            size={14}
                            className="text-[#6C3BFF] dark:text-[#00DDF1] shrink-0 mt-0.5"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2.5 pt-6 mt-6 border-t border-[#6C3BFF]/10 dark:border-white/10">
                    <Link
                      href={`/pricing/${plan.slug}`}
                      className="w-full py-2.5 rounded-xl border border-[#6C3BFF]/20 dark:border-white/15 text-center text-xs font-semibold text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white hover:bg-[#6C3BFF]/5 dark:hover:bg-white/5 block transition-colors"
                    >
                      View Details
                    </Link>
                    <Link
                      href={user ? '/subscription' : '/login'}
                      className={`w-full py-3 rounded-xl text-center text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        featured
                          ? 'zn-btn-primary text-white shadow-md'
                          : 'bg-[#111735] dark:bg-white text-white dark:text-[#090D20] hover:opacity-90'
                      }`}
                    >
                      Get Started <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </StaggerItem>
            )
          })}
        </StaggerGrid>
        <PublicOrganizationCards />
      </div>
    </section>
  )
}
