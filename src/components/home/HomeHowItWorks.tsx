'use client'

import { SpatialDeck, journeyStyle } from './SpatialDeck'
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
import { RevealSection } from './HomeMotion'
import { SceneSlot } from './HomeEnvironment'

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
    <section id="how-it-works" data-zn-journey={WORKFLOW_STEPS.length} style={journeyStyle(WORKFLOW_STEPS.length)} className="zn-workflow zn-chapter relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto zn-journey-sticky">
        <RevealSection className="zn-section-intro zn-journey-intro">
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

        <SceneSlot name="workflow" className="zn-workflow-scene" />
        <SpatialDeck name="Founder workflow" cards={WORKFLOW_STEPS.map((step) => ({
          label: step.title,
          icon: <step.icon size={22} />,
          content: <>
            <p className="zn-world-card-kicker">Step {step.step}</p>
            <p>{step.desc}</p>
          </>,
        }))} />
      </div>
    </section>
  )
}
