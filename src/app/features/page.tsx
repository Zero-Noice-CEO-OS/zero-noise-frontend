'use client'

import Link from 'next/link'
import PageShell from '@/components/PageShell'
import {
  Activity,
  ArrowRight,
  Brain,
  ClipboardCheck,
  Compass,
  Cpu,
  LayoutDashboard,
  Timer,
} from 'lucide-react'

const FEATURES = [
  {
    title: 'Daily Command Center',
    href: '/features/daily-command-center',
    tag: 'Control Panel',
    desc: 'Consolidate daily priorities, focus streaks, energy logs, and strategic indicators in one distraction-free cockpit.',
    icon: LayoutDashboard,
  },
  {
    title: 'Deep Work Sprints',
    href: '/features/deep-work',
    tag: 'Execution',
    desc: 'Protect high-leverage cognitive blocks with structured circular timers, sprint telemetry, and interruption logs.',
    icon: Timer,
  },
  {
    title: 'Goal System',
    href: '/features/goal-system',
    tag: 'Alignment',
    desc: 'Connect quarterly OKRs and strategic milestones directly to daily actions so nothing drifts into busywork.',
    icon: Compass,
  },
  {
    title: 'Activity Intelligence',
    href: '/features/activity-intelligence',
    tag: 'Telemetry',
    desc: 'Audit where your hours actually go—separating high-leverage Build and Lead work from low-value operational noise.',
    icon: Activity,
  },
  {
    title: 'Capability Engine',
    href: '/features/capability-engine',
    tag: 'Skill Matrix',
    desc: 'Benchmark executive and technical capabilities over time with radar telemetry and compounding growth indices.',
    icon: Cpu,
  },
  {
    title: 'AI Executive Coach',
    href: '/features/ai-coach',
    tag: 'Co-Pilot',
    desc: 'Surface bottlenecks, priority leaks, and tailored next-step recommendations grounded in your real execution data.',
    icon: Brain,
  },
  {
    title: 'Performance Reviews',
    href: '/features/reviews',
    tag: 'Rhythm',
    desc: 'Run structured weekly and monthly reviews that turn reflections and metrics into an honest execution score.',
    icon: ClipboardCheck,
  },
]

export default function FeaturesOverviewPage() {
  const breadcrumbs = [
    { label: 'Platform', href: '/features' },
    { label: 'All Features' },
  ]

  return (
    <PageShell
      title="Platform Features"
      description="Every module inside Zero Noise CEO OS is engineered to eliminate operational noise and compound daily execution."
      breadcrumbs={breadcrumbs}
    >
      <div className="space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <Link
                key={feature.href}
                href={feature.href}
                className="group rounded-2xl border border-[#6C3BFF]/15 dark:border-white/10 bg-white/80 dark:bg-[#151B38]/75 backdrop-blur-xl p-6 flex flex-col justify-between gap-5 transition-all hover:border-[#6C3BFF]/40 dark:hover:border-[#00DDF1]/40 hover:-translate-y-0.5 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#6C3BFF]/10 dark:bg-[#00DDF1]/10 text-[#6C3BFF] dark:text-[#00DDF1]">
                      <Icon size={20} />
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#6C3BFF] dark:text-[#00DDF1]">
                      {feature.tag}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#111735] dark:text-white">
                    {feature.title}
                  </h2>
                  <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6C3BFF] dark:text-[#00DDF1] group-hover:gap-2.5 transition-all">
                  Explore module <ArrowRight size={15} />
                </span>
              </Link>
            )
          })}
        </div>

        <div className="rounded-2xl border border-[#6C3BFF]/15 dark:border-white/10 bg-white/75 dark:bg-[#151B38]/70 backdrop-blur-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#111735] dark:text-white">
              Have a feature idea for Zero Noise?
            </h3>
            <p className="text-sm text-[#47516D] dark:text-[#B9C4DE]">
              Vote on upcoming capabilities or submit a request on the public board.
            </p>
          </div>
          <Link
            href="/features-requests"
            className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold bg-[#6C3BFF] text-white hover:bg-[#5b2ee8] transition-colors shrink-0"
          >
            View Feature Requests <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </PageShell>
  )
}
