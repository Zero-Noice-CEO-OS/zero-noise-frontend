'use client'

import { SpatialDeck, journeyStyle } from './SpatialDeck'
import { ActionLink } from './HomeAction'
import { Rocket, Briefcase, Code2, ArrowRight } from 'lucide-react'
import { RevealSection } from './HomeMotion'
import { SceneSlot } from './HomeEnvironment'

const USE_CASES = [
  {
    icon: Rocket,
    role: 'Early-Stage Founders',
    headline: 'Validate & Ship Without Burnout',
    desc: 'Turn scattered daily tasks into structured high-impact audits, protect 90-minute deep work sprints, and keep your core MVP goals on track.',
    outcome: 'Clear daily priorities & honest execution tracking',
    href: '/signup',
    cta: 'Start Free Workspace',
  },
  {
    icon: Briefcase,
    role: 'Scaling Startup CEOs',
    headline: 'Lead With Weekly Strategic Clarity',
    desc: 'Use weekly and monthly reviews alongside your AI Performance Advisor to spot priority leaks, balance energy, and align leadership focus.',
    outcome: 'Compounding weekly reviews & AI calendar coaching',
    href: '/features/ai-coach',
    cta: 'Explore AI Advisor',
  },
  {
    icon: Code2,
    role: 'Builders & Operators',
    headline: 'Benchmark & Compound Core Skills',
    desc: 'Track Speed, Quality, and Consistency inside the Capability Engine so every week of execution builds measurable long-term skill.',
    outcome: 'Radar skill benchmarks & sustained focus streaks',
    href: '/features/capability-engine',
    cta: 'View Capability Engine',
  },
]

export default function HomeUseCases() {
  return (
    <section data-zn-journey={USE_CASES.length} style={journeyStyle(USE_CASES.length)} className="zn-audiences zn-chapter relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto zn-journey-sticky">
        <RevealSection className="zn-section-intro zn-audience-intro">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#6C3BFF] dark:text-[#00DDF1]">
            Built For Leaders
          </span>
          <h2
            className="zn-heading font-bold text-[#111735] dark:text-[#F8FAFF]"
            style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)' }}
          >
            Built for{' '}
            <span className="zn-text-gradient-cyan">Founders, CEOs</span> & Builders
          </h2>
          <p className="text-sm sm:text-base text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
            Whether you are shipping your first product or leading a growing company, ZERØNOISE adapts to your execution rhythm.
          </p>
        </RevealSection>

        <SceneSlot name="audience" />
        <SpatialDeck name="Founder journeys" cards={USE_CASES.map((useCase) => ({
          label: useCase.headline,
          selector: useCase.role,
          icon: <useCase.icon size={22} />,
          content: <>
            <p className="zn-world-card-kicker">{useCase.role}</p>
            <p>{useCase.desc}</p>
            <p className="zn-world-card-outcome">{useCase.outcome}</p>
            <ActionLink href={useCase.href} variant="secondary" size="compact" icon={<ArrowRight size={15} />}>{useCase.cta}</ActionLink>
          </>,
        }))} />
      </div>
    </section>
  )
}
