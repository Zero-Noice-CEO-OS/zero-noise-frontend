'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { HelpCircle, Plus, Minus, ArrowRight } from 'lucide-react'
import { RevealSection } from './HomeMotion'

const FAQS = [
  {
    q: 'What is Zero Noise CEO OS?',
    a: 'It is an executive workspace designed specifically for startup founders and chief executives to minimize daily operational noise, focus on strategic growth, benchmark key skills, and receive daily coaching.',
  },
  {
    q: 'Is my workspace data secure?',
    a: 'Absolutely. All logged activities, skill scores, reflections, and insights are encrypted and accessible only within your secure personal session.',
  },
  {
    q: 'How does the AI Coach work?',
    a: 'The AI Coach processes your daily reflection score, deep work blocks, and energy levels to suggest focus times, calendar adjustments, and strategic priorities.',
  },
]

export default function HomeFaq() {
  const [activeIndex, setActiveIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="relative py-16 sm:py-24 px-4 sm:px-8 lg:px-12 bg-[#EDF1FF]/60 dark:bg-[#10162C]/65 border-t border-[#6C3BFF]/10 dark:border-white/10">
      <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <RevealSection className="lg:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#6C3BFF]/10 dark:bg-[#6C3BFF]/20 text-xs font-bold text-[#6C3BFF] dark:text-[#00DDF1]">
            <HelpCircle size={14} />
            FAQ
          </div>
          <h2
            className="zn-heading font-bold text-[#111735] dark:text-[#F8FAFF]"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
          >
            Frequently Asked <span className="zn-text-gradient-cyan">Questions</span>
          </h2>
          <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
            Clear answers about how ZERØNOISE protects your data and powers your daily founder execution loop.
          </p>
          <Link
            href="/faq"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6C3BFF] dark:text-[#00DDF1] hover:gap-2.5 transition-all pt-1"
          >
            View All FAQs <ArrowRight size={14} />
          </Link>
        </RevealSection>

        <RevealSection delay={0.1} className="lg:col-span-7 space-y-3.5">
          {FAQS.map((faq, idx) => {
            const isOpen = activeIndex === idx
            return (
              <div
                key={faq.q}
                className="zn-glass-card rounded-[20px] overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  id={`faq-trigger-${idx}`}
                  onClick={() => setActiveIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3BFF]"
                >
                  <span className="zn-heading text-sm sm:text-base font-bold text-[#111735] dark:text-white">
                    {faq.q}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#6C3BFF]/10 dark:bg-white/10 text-[#6C3BFF] dark:text-[#00DDF1] flex items-center justify-center shrink-0">
                    {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${idx}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${idx}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] leading-relaxed border-t border-[#6C3BFF]/10 dark:border-white/10">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </RevealSection>
      </div>
    </section>
  )
}
