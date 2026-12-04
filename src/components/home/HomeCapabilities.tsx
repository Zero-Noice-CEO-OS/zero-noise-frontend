'use client'

import Link from 'next/link'
import {
  ClipboardCheck,
  Radar,
  Cpu,
  RefreshCw,
  Timer,
  Target,
  LayoutDashboard,
  ArrowRight,
} from 'lucide-react'
import { RevealSection, StaggerGrid, StaggerItem } from './HomeMotion'

const CORE_CAPABILITIES = [
  {
    icon: ClipboardCheck,
    title: 'Structured Audits',
    desc: 'Log daily activities and score them by business value. Audit how much time goes to high-impact strategy versus operational noise.',
    href: '/features/activity-intelligence',
    cta: 'Explore Audits',
    variant: 'glass',
    badge: 'Activity Intelligence',
  },
  {
    icon: Radar,
    title: 'Skill Benchmarks',
    desc: 'Measure core leadership dimensions—Speed, Quality, and Consistency—and track how your founder capability compounds over time.',
    href: '/features/capability-engine',
    cta: 'View Benchmarks',
    variant: 'gradient',
    badge: 'Capability Engine',
  },
  {
    icon: Cpu,
    title: 'AI Performance Advisor',
    desc: 'An integrated AI co-pilot analyzing your metrics, goals, and focus streaks to deliver actionable daily and calendar coaching.',
    href: '/features/ai-coach',
    cta: 'Explore AI Coach',
    variant: 'glass',
    badge: 'AI Co-Pilot',
  },
  {
    icon: RefreshCw,
    title: 'Continuous Reviews & Loops',
    desc: 'Run structured weekly and monthly reviews that connect reflections, goal progress, and bottlenecks into one honest execution score.',
    href: '/features/reviews',
    cta: 'See Review Loops',
    variant: 'neon',
    badge: 'Execution Rhythm',
  },
]

const SUPPORTING_MODULES = [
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
  return (
    <section id="capabilities" className="relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto space-y-12">
        <RevealSection className="text-center max-w-2xl mx-auto space-y-3">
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

        {/* Primary 4 Capabilities — Varied Card Treatments */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CORE_CAPABILITIES.map((cap) => {
            const Icon = cap.icon
            const cardClasses =
              cap.variant === 'neon'
                ? 'zn-neon-card rounded-[24px] p-7 sm:p-8'
                : cap.variant === 'gradient'
                  ? 'zn-glass-card rounded-[24px] p-7 sm:p-8 bg-gradient-to-br from-[#6C3BFF]/8 via-white/80 to-[#00DDF1]/8 dark:from-[#6C3BFF]/18 dark:via-[#151B38]/90 dark:to-[#00DDF1]/12'
                  : 'zn-glass-card rounded-[24px] p-7 sm:p-8'

            return (
              <StaggerItem key={cap.title} className="h-full">
                <div className={`${cardClasses} h-full flex flex-col justify-between group`}>
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6C3BFF]/15 to-[#00DDF1]/15 border border-[#6C3BFF]/20 dark:border-[#00DDF1]/25 flex items-center justify-center text-[#6C3BFF] dark:text-[#00DDF1]">
                        <Icon size={22} />
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#6C3BFF]/10 dark:bg-white/8 text-[#6C3BFF] dark:text-[#8A65F7]">
                        {cap.badge}
                      </span>
                    </div>

                    <h3 className="zn-heading text-xl font-bold text-[#111735] dark:text-white mb-2.5">
                      {cap.title}
                    </h3>
                    <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
                      {cap.desc}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#6C3BFF]/10 dark:border-white/10">
                    <Link
                      href={cap.href}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6C3BFF] dark:text-[#00DDF1] group-hover:gap-2.5 transition-all"
                    >
                      {cap.cta} <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </StaggerItem>
            )
          })}
        </StaggerGrid>

        {/* Supporting Modules Strip */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SUPPORTING_MODULES.map((mod) => {
            const Icon = mod.icon
            return (
              <StaggerItem key={mod.title}>
                <Link
                  href={mod.href}
                  className="zn-glass-card rounded-[20px] p-5 flex items-start gap-4 group block h-full"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#5265F5]/12 dark:bg-[#5265F5]/20 text-[#5265F5] dark:text-[#00DDF1] flex items-center justify-center shrink-0">
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="zn-heading text-sm font-bold text-[#111735] dark:text-white group-hover:text-[#6C3BFF] dark:group-hover:text-[#00DDF1] transition-colors">
                      {mod.title}
                    </h4>
                    <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] mt-1 leading-relaxed">
                      {mod.desc}
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            )
          })}
        </StaggerGrid>
      </div>
    </section>
  )
}
