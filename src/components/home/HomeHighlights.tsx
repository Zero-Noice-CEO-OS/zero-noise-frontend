'use client'

import { Clock, Target, TrendingUp, Zap } from 'lucide-react'
import { RevealSection, AnimatedNumber } from './HomeMotion'
import { SceneSlot } from './HomeEnvironment'

const HIGHLIGHTS = [
  {
    icon: Clock,
    value: 14.5,
    decimals: 1,
    suffix: 'h',
    label: 'Weekly Deep Work',
  },
  {
    icon: Target,
    value: 92,
    decimals: 0,
    suffix: '%',
    label: 'Goal Alignment',
  },
  {
    icon: TrendingUp,
    value: 7.2,
    decimals: 1,
    prefix: 'Level ',
    label: 'Avg Strategic Index',
  },
  {
    icon: Zap,
    value: 2.5,
    decimals: 1,
    suffix: 'x',
    label: 'Output Velocity',
  },
]

export default function HomeHighlights() {
  return (
    <section aria-label="Founder performance highlights" className="zn-highlights relative px-4 sm:px-8 lg:px-12">
      <RevealSection className="zn-metrics-layout max-w-[1280px] mx-auto">
        <SceneSlot name="growth" className="zn-growth-scene" />
        <div className="zn-metrics" data-zn-surface="growth">
          <div className="zn-metrics-caption">
            <span className="text-xs font-bold uppercase tracking-widest text-[#6C3BFF] dark:text-[#00DDF1]">
              Founder Dashboard Snapshot
            </span>
            <span className="text-[11px] font-medium text-[#47516D] dark:text-[#B9C4DE]">
              Illustrative benchmark preview inside the ZERØNOISE workspace
            </span>
          </div>

          <div className="zn-metrics-readings">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.label} className="zn-metric">
                  <div className="zn-metric-icon">
                    <Icon size={20} />
                  </div>
                  <div>
                    <p className="zn-metric-value zn-heading">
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
