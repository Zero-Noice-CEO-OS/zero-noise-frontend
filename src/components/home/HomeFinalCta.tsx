'use client'

import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { RevealSection } from './HomeMotion'

export default function HomeFinalCta() {
  const { user } = useAuth()
  const ctaTarget = user ? '/dashboard' : '/signup'

  return (
    <section className="relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12 overflow-hidden">
      <RevealSection className="max-w-[1280px] mx-auto">
        <div className="relative rounded-[30px] overflow-hidden p-8 sm:p-14 lg:p-16 text-center zn-neon-card">
          {/* Abstract AI Horizon & Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-[#6C3BFF]/25 blur-[100px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-[#00DDF1]/20 blur-[100px]"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 220"
            fill="none"
            className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-auto opacity-45"
          >
            <path
              d="M0 170 Q 300 80, 600 150 T 1200 110"
              stroke="url(#ctaWave)"
              strokeWidth="2"
            />
            <defs>
              <linearGradient id="ctaWave" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#6C3BFF" stopOpacity="0" />
                <stop offset="50%" stopColor="#00DDF1" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#8A65F7" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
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

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <Link
                href={ctaTarget}
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl zn-btn-primary text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg"
              >
                {user ? 'Enter Cockpit' : 'Get Started Free'} <ArrowRight size={16} />
              </Link>
              <Link
                href="/about"
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl border border-[#6C3BFF]/25 dark:border-white/15 bg-white/80 dark:bg-white/5 text-[#111735] dark:text-white font-semibold text-sm inline-flex items-center justify-center hover:border-[#6C3BFF]/50 dark:hover:border-[#00DDF1]/50 transition-all"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </RevealSection>
    </section>
  )
}
