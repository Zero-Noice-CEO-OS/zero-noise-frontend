'use client'

import { Clock, Target, TrendingUp, Zap } from 'lucide-react'
import { RevealSection, AnimatedNumber } from './HomeMotion'

const HIGHLIGHTS = [
  {
    icon: Clock,
    value: 14.5,
    decimals: 1,
    suffix: 'h',
    label: 'Weekly Deep Work',
    accent: 'text-[#6C3BFF] dark:text-[#8A65F7]',
    bg: 'bg-[#6C3BFF]/10 dark:bg-[#6C3BFF]/20',
  },
  {
    icon: Target,
    value: 92,
    decimals: 0,
    suffix: '%',
    label: 'Goal Alignment',
    accent: 'text-[#0099AD] dark:text-[#00DDF1]',
    bg: 'bg-[#00DDF1]/12 dark:bg-[#00DDF1]/18',
  },
  {
    icon: TrendingUp,
    value: 7.2,
    decimals: 1,
    prefix: 'Level ',
    label: 'Avg Strategic Index',
    accent: 'text-[#5265F5] dark:text-[#7B8CFF]',
    bg: 'bg-[#5265F5]/12 dark:bg-[#5265F5]/22',
  },
  {
    icon: Zap,
    value: 2.5,
    decimals: 1,
    suffix: 'x',
    label: 'Output Velocity',
    accent: 'text-[#6C3BFF] dark:text-[#00DDF1]',
    bg: 'bg-[#8A65F7]/12 dark:bg-[#8A65F7]/20',
  },
]

export default function HomeHighlights() {
  return (
    <section aria-label="Founder performance highlights" className="relative z-10 px-4 sm:px-8 lg:px-12 pb-16 sm:pb-20">
      <RevealSection className="max-w-[1280px] mx-auto">
        <div className="zn-glass-card rounded-[24px] p-5 sm:p-7 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 mb-6 border-b border-[#6C3BFF]/10 dark:border-white/10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#6C3BFF] dark:text-[#00DDF1]">
              Founder Dashboard Snapshot
            </span>
            <span className="text-[11px] font-medium text-[#47516D] dark:text-[#B9C4DE]">
              Illustrative benchmark preview inside the ZERØNOISE workspace
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.label} className="flex items-center gap-3.5 sm:gap-4">
                  <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl ${item.bg} ${item.accent} flex items-center justify-center shrink-0`}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <p className={`zn-heading text-xl sm:text-2xl lg:text-3xl font-bold ${item.accent}`}>
                      <AnimatedNumber
                        target={item.value}
                        decimals={item.decimals}
                        prefix={item.prefix}
                        suffix={item.suffix}
                      />
                    </p>
                    <p className="text-xs font-semibold text-[#47516D] dark:text-[#B9C4DE] mt-0.5">
                      {item.label}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </RevealSection>
    </section>
  )
}
