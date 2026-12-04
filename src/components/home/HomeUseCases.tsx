'use client'

import Link from 'next/link'
import { Rocket, Briefcase, Code2, ArrowRight } from 'lucide-react'
import { RevealSection, StaggerGrid, StaggerItem } from './HomeMotion'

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
    <section className="relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12">
      <div className="max-w-[1280px] mx-auto space-y-12">
        <RevealSection className="text-center max-w-2xl mx-auto space-y-3">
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

        <StaggerGrid className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {USE_CASES.map((item) => {
            const Icon = item.icon
            return (
              <StaggerItem key={item.role} className="h-full">
                <div className="zn-glass-card rounded-[24px] p-7 h-full flex flex-col justify-between group">
                  <div>
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#6C3BFF] to-[#00DDF1] text-white flex items-center justify-center shadow-md">
                        <Icon size={20} />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#6C3BFF] dark:text-[#00DDF1]">
                        {item.role}
                      </span>
                    </div>

                    <h3 className="zn-heading text-xl font-bold text-[#111735] dark:text-white mb-2.5">
                      {item.headline}
                    </h3>
                    <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-5 mt-6 border-t border-[#6C3BFF]/10 dark:border-white/10 space-y-3">
                    <p className="text-xs font-semibold text-[#111735] dark:text-[#F8FAFF]">
                      {item.outcome}
                    </p>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6C3BFF] dark:text-[#00DDF1] group-hover:gap-2.5 transition-all"
                    >
                      {item.cta} <ArrowRight size={14} />
                    </Link>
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
