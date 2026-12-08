'use client'

import { SpatialDeck, journeyStyle } from './SpatialDeck'
import { ActionLink } from './HomeAction'
import {
  ClipboardCheck,
  Radar,
  Cpu,
  RefreshCw,
  Timer,
  Target,
  LayoutDashboard,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react'
import { RevealSection } from './HomeMotion'
import { SceneSlot } from './HomeEnvironment'

type Capability = {
  icon: LucideIcon
  title: string
  desc: string
  href: string
  cta?: string
  badge?: string
}

const CORE_CAPABILITIES: Capability[] = [
  {
    icon: ClipboardCheck,
    title: 'Structured Audits',
    desc: 'Log daily activities and score them by business value. Audit how much time goes to high-impact strategy versus operational noise.',
    href: '/features/activity-intelligence',
    cta: 'Explore Audits',
    badge: 'Activity Intelligence',
  },
  {
    icon: Radar,
    title: 'Skill Benchmarks',
    desc: 'Measure core leadership dimensions—Speed, Quality, and Consistency—and track how your founder capability compounds over time.',
    href: '/features/capability-engine',
    cta: 'View Benchmarks',
    badge: 'Capability Engine',
  },
  {
    icon: Cpu,
    title: 'AI Performance Advisor',
    desc: 'An integrated AI co-pilot analyzing your metrics, goals, and focus streaks to deliver actionable daily and calendar coaching.',
    href: '/features/ai-coach',
    cta: 'Explore AI Coach',
    badge: 'AI Co-Pilot',
  },
  {
    icon: RefreshCw,
    title: 'Continuous Reviews & Loops',
    desc: 'Run structured weekly and monthly reviews that connect reflections, goal progress, and bottlenecks into one honest execution score.',
    href: '/features/reviews',
    cta: 'See Review Loops',
    badge: 'Execution Rhythm',
  },
]

const SUPPORTING_MODULES: Capability[] = [
  {
    icon: Timer,
    title: 'Deep Work Sprints',
    desc: 'Protect distraction-free 90-minute building blocks with circular focus timers.',
    href: '/features/deep-work',
  },
  {
    icon: Target,
    title: 'Goal System',
    desc: 'Align daily execution directly to measurable strategic milestones.',
    href: '/features/goal-system',
  },
  {
    icon: LayoutDashboard,
    title: 'Daily Command Center',
    desc: 'One unified cockpit for morning intentions, logs, and energy tracking.',
    href: '/features/daily-command-center',
  },
]

export default function HomeCapabilities() {
  const capabilities = [...CORE_CAPABILITIES, ...SUPPORTING_MODULES]

  return (
    <section id="capabilities" data-zn-journey={capabilities.length} style={journeyStyle(capabilities.length)} className="zn-capabilities zn-chapter relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto zn-journey-sticky">
        <RevealSection className="zn-section-intro zn-cap-intro">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#6C3BFF] dark:text-[#00DDF1]">
            Platform Architecture
          </span>
          <h2
            className="zn-heading font-bold text-[#111735] dark:text-[#F8FAFF]"
            style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)' }}
          >
            Core Capabilities for{' '}
            <span className="zn-text-gradient-violet">High-Performance</span> Founders
          </h2>
          <p className="text-sm sm:text-base text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
            A structured, AI-powered operating system engineered to eliminate operational noise and turn daily plans into consistent execution.
          </p>
        </RevealSection>

        <SceneSlot name="modules" />
        <SpatialDeck name="Core capabilities" cards={capabilities.map((capability) => ({
          label: capability.title,
          headingHref: capability.cta ? undefined : capability.href,
          icon: <capability.icon size={22} />,
          content: <>
            {capability.badge && <p className="zn-world-card-kicker">{capability.badge}</p>}
            <p>{capability.desc}</p>
            {capability.cta && (
              <ActionLink href={capability.href} variant="quiet" size="compact" icon={<ArrowRight size={15} />}>{capability.cta}</ActionLink>
            )}
          </>,
        }))} />
      </div>
    </section>
  )
}
