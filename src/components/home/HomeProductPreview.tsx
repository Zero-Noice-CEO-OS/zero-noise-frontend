'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { ActionLink } from './HomeAction'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Bot,
  Radar,
  Timer,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react'
import { RevealSection } from './HomeMotion'
import { SceneSlot } from './HomeEnvironment'

type PreviewTab = 'cockpit' | 'coach' | 'skills' | 'deepwork'

const TABS: { id: PreviewTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'cockpit', label: 'Command Center', icon: LayoutDashboard },
  { id: 'coach', label: 'AI Coach', icon: Bot },
  { id: 'skills', label: 'Skill Benchmarks', icon: Radar },
  { id: 'deepwork', label: 'Deep Work', icon: Timer },
]

export default function HomeProductPreview() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('cockpit')
  const tabs = useRef<Array<HTMLButtonElement | null>>([])

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = TABS.length - 1
    const destinations: Record<string, number | undefined> = {
      ArrowLeft: (index + last) % TABS.length,
      ArrowRight: (index + 1) % TABS.length,
      Home: 0,
      End: last,
    }
    const next = destinations[event.key]
    if (next === undefined) return
    event.preventDefault()
    setActiveTab(TABS[next].id)
    tabs.current[next]?.focus()
  }

  return (
    <section id="preview" className="zn-preview zn-chapter relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto space-y-10">
        <RevealSection className="zn-section-intro zn-preview-intro">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#6C3BFF] dark:text-[#00DDF1]">
            Product Experience Preview
          </span>
          <h2
            className="zn-heading font-bold text-[#111735] dark:text-[#F8FAFF]"
            style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)' }}
          >
            Inside the <span className="zn-text-gradient-violet">ZERØNOISE</span> Cockpit
          </h2>
          <p className="text-sm sm:text-base text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
            Switch between core workspace modules to see how daily logs, deep work sprints, skill radars, and AI coaching fit together.
          </p>
        </RevealSection>

        <RevealSection delay={0.1} className="zn-cockpit-console">
          <div className="zn-cockpit-surface" data-zn-surface="cockpit">
          <SceneSlot name="cockpit" className="zn-cockpit-scene" />
          <div className="zn-cockpit-rail">
            {/* Interactive Tab Switcher */}
            <div className="zn-cockpit-tabs" role="tablist" aria-label="Workspace modules preview">
              {TABS.map((tab, index) => {
                const Icon = tab.icon
                const active = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    data-zn-select={index}
                    ref={(element) => { tabs.current[index] = element }}
                    id={`zn-preview-tab-${tab.id}`}
                    aria-controls="zn-preview-panel"
                    aria-selected={active}
                    tabIndex={active ? 0 : -1}
                    onKeyDown={(event) => moveTab(event, index)}
                    onClick={() => setActiveTab(tab.id)}
                    className="zn-cockpit-tab"
                  >
                    <Icon size={15} />
                    {tab.label}
                  </button>
                )
              })}
            </div>

          </div>

          {/* Dashboard Frame */}
          <div className="zn-dashboard-frame">
            <div className="zn-dashboard-window">
              {/* Mock Window Header */}
              <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-[#6C3BFF]/12 dark:border-white/10 bg-[#F7F8FF]/80 dark:bg-[#090D20]/80">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#6C3BFF]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#5265F5]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00DDF1]" />
                  <span className="ml-2 text-xs font-bold text-[#111735] dark:text-white">
                    Zero Noise CEO OS — Workspace Preview
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-[#6C3BFF] dark:text-[#00DDF1] px-2.5 py-0.5 rounded-full bg-[#6C3BFF]/10 dark:bg-[#00DDF1]/12">
                  Illustrative UI
                </span>
              </div>

              {/* Tab Content */}
              <div id="zn-preview-panel" role="tabpanel" aria-labelledby={`zn-preview-tab-${activeTab}`} tabIndex={0} className="zn-dashboard-content">
                <AnimatePresence mode="wait">
                  {activeTab === 'cockpit' && (
                    <motion.div
                      key="cockpit"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="grid grid-cols-1 md:grid-cols-3 gap-5"
                    >
                      <div className="md:col-span-2 rounded-2xl p-5 bg-[#F7F8FF] dark:bg-[#090D20]/70 border border-[#6C3BFF]/12 dark:border-white/10 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="zn-heading text-base font-bold text-[#111735] dark:text-white">
                            Daily Execution &amp; Impact Score
                          </h3>
                          <span className="text-xs font-bold text-[#6C3BFF] dark:text-[#00DDF1]">
                            Level 7.2
                          </span>
                        </div>
                        <div className="space-y-3">
                          {[
                            { label: 'Strategic Product Build', pct: 86 },
                            { label: 'Goal Alignment', pct: 92 },
                            { label: 'Focus Consistency', pct: 78 },
                          ].map((row) => (
                            <div key={row.label} className="space-y-1">
                              <div className="flex justify-between text-xs font-medium text-[#47516D] dark:text-[#B9C4DE]">
                                <span>{row.label}</span>
                                <span className="font-bold text-[#111735] dark:text-white">{row.pct}%</span>
                              </div>
                              <div className="h-2 rounded-full bg-[#EDF1FF] dark:bg-white/10 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-[#6C3BFF] to-[#00DDF1]"
                                  style={{ width: `${row.pct}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl p-5 bg-[#F7F8FF] dark:bg-[#090D20]/70 border border-[#6C3BFF]/12 dark:border-white/10 flex flex-col justify-between space-y-4">
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6C3BFF] dark:text-[#00DDF1]">
                            <Sparkles size={12} /> Today&apos;s Priority
                          </span>
                          <p className="text-sm font-semibold text-[#111735] dark:text-white mt-2">
                            Complete 90-min deep work sprint &amp; log impact audit.
                          </p>
                        </div>
                        <ActionLink href="/features/daily-command-center" variant="quiet" icon={<ArrowRight size={15} />}>Learn about Command Center</ActionLink>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'coach' && (
                    <motion.div
                      key="coach"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="grid grid-cols-1 md:grid-cols-2 gap-5"
                    >
                      <div className="rounded-2xl p-5 bg-[#F7F8FF] dark:bg-[#090D20]/70 border border-[#6C3BFF]/12 dark:border-white/10 space-y-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#6C3BFF] dark:text-[#00DDF1]">
                          AI Performance Advisor
                        </span>
                        <p className="text-sm text-[#111735] dark:text-white font-medium leading-relaxed">
                          &ldquo;Your deep work output peaked between 8:30 AM and 11:00 AM this week. Shift reactive meetings to late afternoon and protect two 90-minute morning blocks.&rdquo;
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#6C3BFF]/10 dark:bg-white/10 text-[#6C3BFF] dark:text-[#00DDF1] font-semibold">
                            Calendar Coaching
                          </span>
                          <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#00DDF1]/12 text-[#0099AD] dark:text-[#00DDF1] font-semibold">
                            Energy Alignment
                          </span>
                        </div>
                      </div>
                      <div className="rounded-2xl p-5 bg-[#F7F8FF] dark:bg-[#090D20]/70 border border-[#6C3BFF]/12 dark:border-white/10 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <h4 className="zn-heading text-sm font-bold text-[#111735] dark:text-white">
                            Actionable Next Steps
                          </h4>
                          <ul className="space-y-2 text-xs text-[#47516D] dark:text-[#B9C4DE]">
                            <li className="flex items-center gap-2">
                              <CheckCircle2 size={14} className="text-[#6C3BFF] dark:text-[#00DDF1] shrink-0" />
                              Audit low-impact meetings from yesterday&apos;s log
                            </li>
                            <li className="flex items-center gap-2">
                              <CheckCircle2 size={14} className="text-[#6C3BFF] dark:text-[#00DDF1] shrink-0" />
                              Lock 90-minute sprint on top strategic goal
                            </li>
                          </ul>
                        </div>
                        <ActionLink href="/features/ai-coach" variant="quiet" icon={<ArrowRight size={15} />}>Explore AI Coach</ActionLink>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'skills' && (
                    <motion.div
                      key="skills"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="grid grid-cols-1 md:grid-cols-3 gap-5"
                    >
                      {[
                        { name: 'Execution Speed', score: '8.1 / 10', pct: 81 },
                        { name: 'Strategic Quality', score: '7.6 / 10', pct: 76 },
                        { name: 'Daily Consistency', score: '8.4 / 10', pct: 84 },
                      ].map((skill) => (
                        <div
                          key={skill.name}
                          className="rounded-2xl p-5 bg-[#F7F8FF] dark:bg-[#090D20]/70 border border-[#6C3BFF]/12 dark:border-white/10 space-y-3"
                        >
                          <p className="text-xs font-bold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
                            {skill.name}
                          </p>
                          <p className="zn-heading text-2xl font-bold text-[#111735] dark:text-white">
                            {skill.score}
                          </p>
                          <div className="h-2 rounded-full bg-[#EDF1FF] dark:bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#6C3BFF] to-[#00DDF1]"
                              style={{ width: `${skill.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}

                  {activeTab === 'deepwork' && (
                    <motion.div
                      key="deepwork"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center"
                    >
                      <div className="flex items-center justify-center py-4">
                        <div className="w-44 h-44 rounded-full border-4 border-[#6C3BFF]/25 dark:border-[#00DDF1]/30 flex flex-col items-center justify-center bg-[#F7F8FF] dark:bg-[#090D20]/80 shadow-inner">
                          <span className="text-[11px] font-bold uppercase tracking-widest text-[#6C3BFF] dark:text-[#00DDF1]">
                            Focus Sprint
                          </span>
                          <span className="zn-heading text-3xl font-bold text-[#111735] dark:text-white mt-1">
                            90:00
                          </span>
                          <span className="text-xs text-[#47516D] dark:text-[#B9C4DE] mt-0.5">
                            Distraction-Free
                          </span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <h4 className="zn-heading text-lg font-bold text-[#111735] dark:text-white">
                          Protected Deep Work Sessions
                        </h4>
                        <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
                          Run timed deep work blocks tied directly to your active goals, then log your focus quality so your weekly review reflects real output.
                        </p>
                        <ActionLink href="/features/deep-work" variant="quiet" icon={<ArrowRight size={15} />}>Explore Deep Work</ActionLink>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
          </div>
        </RevealSection>
      </div>
    </section>
  )
}
