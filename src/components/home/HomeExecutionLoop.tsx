'use client'

import { SpatialDeck, journeyStyle } from './SpatialDeck'
import { Target, Zap, BarChart3, TrendingUp } from 'lucide-react'
import { RevealSection } from './HomeMotion'
import { SceneSlot } from './HomeEnvironment'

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
    <section data-zn-journey={LOOP_NODES.length} style={journeyStyle(LOOP_NODES.length)} className="zn-loop zn-chapter relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12">
      <div className="zn-loop-shell zn-journey-sticky">
        {/* Left: Product Logic & 3 Core Loop Pillars */}
        <RevealSection className="zn-section-intro zn-loop-intro">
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

          <div className="zn-loop-policies">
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

        <RevealSection delay={0.12} className="zn-loop-figure">
          <SceneSlot name="loop" className="zn-loop-scene" />
          <div className="zn-loop-data">
            <div className="zn-loop-score" data-zn-surface="loop">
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

              <div className="zn-loop-meter">
                <div className="zn-loop-meter-label">
                  <span>CEO Operating Score</span>
                  <span>78%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EDF1FF] dark:bg-white/10 overflow-hidden">
                  <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-[#6C3BFF] via-[#5265F5] to-[#00DDF1]" />
                </div>
              </div>
            </div>

            <SpatialDeck name="Execution stages" cards={LOOP_NODES.map((stage) => ({
              label: stage.title, icon: <stage.icon size={22} />, content: <p>{stage.desc}</p>,
            }))} />

            <div className="zn-loop-quote">
              &ldquo;Protect a 90-min deep work session this morning to finalize core product milestones.&rdquo;
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  )
}
