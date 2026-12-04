'use client'

import { Target, Zap, BarChart3, TrendingUp, ArrowRight } from 'lucide-react'
import { RevealSection } from './HomeMotion'

const LOOP_NODES = [
  { icon: Target, title: 'Plan', desc: 'Set priorities & goals' },
  { icon: Zap, title: 'Execute', desc: 'Do deep, focused work' },
  { icon: BarChart3, title: 'Review', desc: 'Track progress & score' },
  { icon: TrendingUp, title: 'Improve', desc: 'Apply AI insights' },
]

const CORE_STEPS = [
  {
    step: '1',
    title: 'Audit Focus Areas',
    desc: 'Log daily activities and score them by strategic impact versus low-value noise.',
  },
  {
    step: '2',
    title: 'Protect Deep Blocks',
    desc: 'Run distraction-free circular timers in dedicated deep work sprints.',
  },
  {
    step: '3',
    title: 'Consult AI Co-Pilot',
    desc: 'Extract weekly bottlenecks, priority leaks, and calendar recommendations.',
  },
]

export default function HomeExecutionLoop() {
  return (
    <section className="relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12 bg-[#EDF1FF]/65 dark:bg-[#10162C]/70 border-y border-[#6C3BFF]/10 dark:border-white/10">
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Product Logic & 3 Core Loop Pillars */}
        <RevealSection className="lg:col-span-5 space-y-6">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#6C3BFF] dark:text-[#00DDF1]">
            Compounding Execution
          </span>
          <h2
            className="zn-heading font-bold text-[#111735] dark:text-[#F8FAFF] leading-tight"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
          >
            Continuous Review &{' '}
            <span className="zn-text-gradient-cyan">Execution Loops</span>
          </h2>
          <p className="text-sm sm:text-base text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
            ZERØNOISE connects daily reflections, weekly goals, and skill benchmarks into one unified rhythm—so you avoid context-switching and compound output week after week.
          </p>

          <div className="space-y-4 pt-2">
            {CORE_STEPS.map((item) => (
              <div key={item.step} className="flex items-start gap-4">
                <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6C3BFF] to-[#00DDF1] text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-md">
                  {item.step}
                </span>
                <div>
                  <h3 className="zn-heading text-sm sm:text-base font-bold text-[#111735] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] mt-0.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </RevealSection>

        {/* Right: Animated Connected Loop & Weekly Score Card */}
        <RevealSection delay={0.12} className="lg:col-span-7">
          <div className="zn-neon-card rounded-[28px] p-6 sm:p-8 space-y-6 relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#6C3BFF]/12 dark:border-white/10 pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#6C3BFF] dark:text-[#00DDF1]">
                  Weekly Score (Illustrative)
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="zn-heading text-3xl sm:text-4xl font-bold text-[#111735] dark:text-white">
                    7.2
                  </span>
                  <span className="text-sm font-semibold text-[#47516D] dark:text-[#B9C4DE]">
                    / 10
                  </span>
                  <span className="ml-2 text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#6C3BFF]/12 dark:bg-[#00DDF1]/15 text-[#6C3BFF] dark:text-[#00DDF1]">
                    +8% vs last week
                  </span>
                </div>
              </div>

              <div className="w-full sm:w-48 space-y-1.5">
                <div className="flex justify-between text-[11px] font-semibold text-[#47516D] dark:text-[#B9C4DE]">
                  <span>CEO Operating Score</span>
                  <span>78%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EDF1FF] dark:bg-white/10 overflow-hidden">
                  <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-[#6C3BFF] via-[#5265F5] to-[#00DDF1]" />
                </div>
              </div>
            </div>

            {/* Connected 4-Stage Cycle */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 relative">
              {LOOP_NODES.map((node, index) => {
                const Icon = node.icon
                return (
                  <div
                    key={node.title}
                    className="relative rounded-2xl p-4 bg-[#F7F8FF] dark:bg-[#090D20]/75 border border-[#6C3BFF]/15 dark:border-white/10 flex flex-col gap-2.5 hover:border-[#6C3BFF]/45 dark:hover:border-[#00DDF1]/45 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6C3BFF]/15 to-[#00DDF1]/15 text-[#6C3BFF] dark:text-[#00DDF1] flex items-center justify-center">
                        <Icon size={17} />
                      </span>
                      {index < LOOP_NODES.length - 1 && (
                        <ArrowRight
                          size={14}
                          className="hidden xl:block text-[#8A65F7] dark:text-[#00DDF1]"
                        />
                      )}
                    </div>
                    <div>
                      <h4 className="zn-heading text-sm font-bold text-[#111735] dark:text-white">
                        {node.title}
                      </h4>
                      <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] mt-0.5">
                        {node.desc}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="rounded-2xl p-4 bg-[#F7F8FF]/90 dark:bg-white/5 border border-[#6C3BFF]/12 dark:border-white/10 text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] italic">
              &ldquo;Protect a 90-min deep work session this morning to finalize core product milestones.&rdquo;
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  )
}
