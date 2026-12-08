'use client'

import { ActionLink } from './HomeAction'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { RevealSection } from './HomeMotion'
import { SceneSlot } from './HomeEnvironment'

export default function HomeFinalCta() {
  const { user } = useAuth()
  const ctaTarget = user ? '/dashboard' : '/signup'

  return (
    <section className="zn-final zn-theater zn-chapter relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12 overflow-hidden">
      <RevealSection className="max-w-[1280px] mx-auto">
        <div className="zn-final-layout">
          <SceneSlot name="final" className="zn-final-scene" />
          <div className="zn-final-copy max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#6C3BFF]/12 dark:bg-[#00DDF1]/12 border border-[#6C3BFF]/25 dark:border-[#00DDF1]/30 text-xs font-bold text-[#6C3BFF] dark:text-[#00DDF1]">
              <Sparkles size={13} />
              1% Better Every Day
            </div>

            <h2
              className="zn-heading font-bold text-[#111735] dark:text-white leading-tight"
              style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3.1rem)' }}
            >
              Ready to Turn Your Goals into{' '}
              <span className="zn-text-gradient-cyan">Real Results?</span>
            </h2>

            <p className="text-sm sm:text-base text-[#47516D] dark:text-[#B9C4DE] max-w-lg mx-auto leading-relaxed">
              Measure your execution, protect deep work, and compound your leadership capabilities inside one focused CEO OS.
            </p>

            <div className="zn-cta-row pt-2">
              <ActionLink href={ctaTarget} icon={<ArrowRight size={16} />}>
                {user ? 'Enter Cockpit' : 'Get Started Free'}
              </ActionLink>
              <ActionLink href="/about" variant="secondary">Learn More</ActionLink>
            </div>
          </div>
        </div>
      </RevealSection>
    </section>
  )
}
