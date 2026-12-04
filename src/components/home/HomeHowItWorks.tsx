'use client'

import {
  UserPlus,
  Target,
  ListChecks,
  Timer,
  Bot,
  CalendarCheck,
  TrendingUp,
  Layers,
} from 'lucide-react'
import { RevealSection, StaggerGrid, StaggerItem } from './HomeMotion'

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Create Account',
    desc: 'Sign up in seconds and initialize your free founder workspace instantly.',
  },
  {
    step: '02',
    icon: Target,
    title: 'Set Goals',
    desc: 'Define what matters and align your daily execution blocks to clear outcomes.',
  },
  {
    step: '03',
    icon: ListChecks,
    title: 'Log Activities',
    desc: 'Track your daily actions and build an honest, noise-free execution score.',
  },
  {
    step: '04',
    icon: Timer,
    title: 'Deep Work',
    desc: 'Block distractions and complete focused 90-minute building sprints.',
  },
  {
    step: '05',
    icon: Bot,
    title: 'AI Coach',
    desc: 'Consult your AI advisor for tailored focus and calendar recommendations.',
  },
  {
    step: '06',
    icon: CalendarCheck,
    title: 'Weekly Reviews',
    desc: 'Audit your metrics, reflect on wins, and identify priority bottlenecks.',
  },
  {
    step: '07',
    icon: TrendingUp,
    title: 'Improve Score',
    desc: 'Watch your strategic execution score compound day over day.',
  },
  {
    step: '08',
    icon: Layers,
    title: 'Build Capability',
    desc: 'Benchmark radar metrics and develop lasting executive habits.',
  },
]

export default function HomeHowItWorks() {
  return (
    <section id="how-it-works" className="relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto space-y-12">
        <RevealSection className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#6C3BFF] dark:text-[#00DDF1]">
            8-Step Founder Workflow
          </span>
          <h2
            className="zn-heading font-bold text-[#111735] dark:text-[#F8FAFF]"
            style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)' }}
          >
            How <span className="zn-text-gradient-violet">ZERØNOISE</span> Works
          </h2>
          <p className="text-sm sm:text-base text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
            A repeatable, eight-step operating rhythm designed to bring clarity, focus, and measurable growth to your founder journey.
          </p>
        </RevealSection>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon
            return (
              <StaggerItem key={item.step} className="h-full">
                <div className="zn-glass-card rounded-[22px] p-6 h-full flex flex-col justify-between group">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6C3BFF] to-[#5265F5] text-white flex items-center justify-center shadow-md">
                        <Icon size={18} />
                      </span>
                      <span className="zn-heading text-xs font-bold px-2.5 py-1 rounded-full bg-[#6C3BFF]/10 dark:bg-white/8 text-[#6C3BFF] dark:text-[#00DDF1]">
                        Step {item.step}
                      </span>
                    </div>

                    <h3 className="zn-heading text-base font-bold text-[#111735] dark:text-white group-hover:text-[#6C3BFF] dark:group-hover:text-[#00DDF1] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            )
          })}
        </StaggerGrid>
      </div>
    </section>
  )
}
