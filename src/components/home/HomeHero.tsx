'use client'

import { useState, MouseEvent } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import {
  Sparkles,
  ChevronRight,
  CheckCircle2,
  Brain,
  Target,
  Activity,
  Cpu,
  ArrowUpRight,
} from 'lucide-react'

export default function HomeHero() {
  const { user } = useAuth()
  const prefersReduced = useReducedMotion()
  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReduced) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setParallax({ x: nx * 16, y: ny * 12 })
  }

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0 })
  }

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative pt-24 pb-10 sm:pt-28 sm:pb-14 lg:pt-24 lg:pb-10 lg:min-h-[calc(100dvh-24px)] flex items-center overflow-hidden"
    >
      {/* Flowing Violet & Cyan Light Ribbons */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full bg-[#6C3BFF]/18 dark:bg-[#6C3BFF]/26 blur-[120px] zn-animate-ribbon"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 -right-24 w-[480px] h-[480px] rounded-full bg-[#00DDF1]/15 dark:bg-[#00DDF1]/20 blur-[130px] zn-animate-ribbon"
        style={{ animationDelay: '-6s' }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 420"
        fill="none"
        className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-auto opacity-45 dark:opacity-65"
      >
        <path
          d="M-40 300 C 260 190, 520 390, 840 250 C 1100 135, 1300 240, 1490 150"
          stroke="url(#znHeroRibbon1)"
          strokeWidth="2"
        />
        <path
          d="M-40 340 C 300 240, 620 410, 920 290 C 1180 185, 1340 270, 1490 210"
          stroke="url(#znHeroRibbon2)"
          strokeWidth="1.2"
          strokeDasharray="6 6"
        />
        <defs>
          <linearGradient id="znHeroRibbon1" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6C3BFF" stopOpacity="0" />
            <stop offset="35%" stopColor="#8A65F7" stopOpacity="0.65" />
            <stop offset="70%" stopColor="#00DDF1" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#00DDF1" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="znHeroRibbon2" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00DDF1" stopOpacity="0" />
            <stop offset="50%" stopColor="#5265F5" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#6C3BFF" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Messaging & CTAs */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6C3BFF]/10 dark:bg-[#6C3BFF]/20 border border-[#6C3BFF]/25 dark:border-[#8A65F7]/35 text-xs font-semibold text-[#6C3BFF] dark:text-[#00DDF1]"
            >
              <Sparkles size={13} className="shrink-0" />
              <span>Founder CEO Operating System</span>
            </motion.div>

            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="zn-heading font-bold tracking-tight text-[#111735] dark:text-[#F8FAFF] leading-[1.06]"
              style={{ fontSize: 'clamp(2.35rem, 4.4vw, 4.15rem)' }}
            >
              Think <span className="zn-text-gradient-violet">Smarter.</span>
              <br />
              Execute <span className="zn-text-gradient-cyan">Better.</span>
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="text-base sm:text-lg text-[#47516D] dark:text-[#B9C4DE] max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Your daily AI-powered operating system for focused founders. Turn daily actions into structured audits, benchmark core leadership skills, protect deep work, and let an AI coach sharpen tomorrow&apos;s execution.
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3.5 pt-1"
            >
              {user ? (
                <Link
                  href="/dashboard"
                  className="zn-btn-primary px-7 py-3.5 rounded-2xl text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-lg"
                >
                  Enter Cockpit <ChevronRight size={17} />
                </Link>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="zn-btn-primary px-7 py-3.5 rounded-2xl text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-lg"
                  >
                    Initialize OS — Free <ChevronRight size={17} />
                  </Link>
                  <Link
                    href="/login"
                    className="px-6 py-3.5 rounded-2xl border border-[#6C3BFF]/25 dark:border-white/15 bg-white/80 dark:bg-[#151B38]/75 backdrop-blur-md text-[#111735] dark:text-[#F8FAFF] hover:border-[#6C3BFF]/60 dark:hover:border-[#00DDF1]/50 font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-all"
                  >
                    Enter Cockpit <ArrowUpRight size={16} />
                  </Link>
                </>
              )}
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.34 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#47516D] dark:text-[#B9C4DE]"
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
                No Setup Hassle
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
                Founder Focused
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
                All-in-One Workspace
              </span>
            </motion.div>
          </div>

          {/* Right Column: Animated Holographic Neural CEO OS Interface */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15 }}
            className="lg:col-span-6 relative flex items-center justify-center py-4 lg:py-0"
          >
            <div
              className="relative w-full max-w-[540px] aspect-square max-h-[460px] sm:max-h-[500px] flex items-center justify-center transition-transform duration-300 ease-out"
              style={{
                transform: prefersReduced
                  ? undefined
                  : `translate3d(${parallax.x * 0.4}px, ${parallax.y * 0.4}px, 0)`,
              }}
            >
              {/* Soft Holographic Platform Glow */}
              <div className="absolute inset-8 rounded-full bg-gradient-to-tr from-[#6C3BFF]/25 via-[#5265F5]/15 to-[#00DDF1]/25 blur-3xl" />

              {/* Outer Orbit Ring */}
              <div className="absolute w-[84%] h-[84%] rounded-full border border-dashed border-[#6C3BFF]/25 dark:border-[#8A65F7]/30 zn-animate-orbit">
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#00DDF1] shadow-[0_0_12px_#00DDF1]" />
                <span className="absolute bottom-6 right-6 w-2 h-2 rounded-full bg-[#8A65F7] shadow-[0_0_10px_#8A65F7]" />
              </div>

              {/* Inner Orbit Ring */}
              <div className="absolute w-[62%] h-[62%] rounded-full border border-[#00DDF1]/25 dark:border-[#00DDF1]/30 zn-animate-orbit-reverse">
                <span className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#6C3BFF] shadow-[0_0_12px_#6C3BFF]" />
              </div>

              {/* Central Neural AI Core */}
              <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full zn-glass-card flex flex-col items-center justify-center text-center p-4 border-[#6C3BFF]/35 dark:border-[#00DDF1]/40">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 180"
                  className="absolute inset-0 w-full h-full opacity-55"
                >
                  <circle cx="90" cy="90" r="76" stroke="url(#coreRing)" strokeWidth="1.2" fill="none" />
                  <path d="M40 70 L90 42 L140 70 L125 126 L55 126 Z" stroke="url(#coreRing)" strokeWidth="1" fill="none" />
                  <circle cx="90" cy="42" r="3" fill="#00DDF1" />
                  <circle cx="40" cy="70" r="2.5" fill="#8A65F7" />
                  <circle cx="140" cy="70" r="2.5" fill="#00DDF1" />
                  <circle cx="55" cy="126" r="2.5" fill="#5265F5" />
                  <circle cx="125" cy="126" r="2.5" fill="#8A65F7" />
                  <defs>
                    <linearGradient id="coreRing" x1="0" y1="0" x2="180" y2="180">
                      <stop offset="0%" stopColor="#6C3BFF" />
                      <stop offset="100%" stopColor="#00DDF1" />
                    </linearGradient>
                  </defs>
                </svg>

                <div className="relative z-10 w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6C3BFF] via-[#5265F5] to-[#00DDF1] flex items-center justify-center text-white shadow-lg mb-2">
                  <Brain size={24} />
                </div>
                <span className="relative z-10 text-xs font-bold uppercase tracking-widest text-[#6C3BFF] dark:text-[#00DDF1]">
                  AI CEO OS
                </span>
                <span className="relative z-10 text-[11px] text-[#47516D] dark:text-[#B9C4DE] mt-0.5">
                  Neural Execution Core
                </span>
              </div>

              {/* Floating Card 1: Top Left — Structured Audit */}
              <div className="absolute top-2 left-0 sm:left-2 w-40 sm:w-48 p-3 rounded-2xl zn-glass-card zn-animate-float">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6C3BFF] dark:text-[#8A65F7]">
                    Structured Audit
                  </span>
                  <Activity size={13} className="text-[#00DDF1]" />
                </div>
                <p className="text-xs sm:text-sm font-bold text-[#111735] dark:text-white">
                  High-Impact Focus
                </p>
                <div className="mt-2 h-1.5 rounded-full bg-[#EDF1FF] dark:bg-white/10 overflow-hidden">
                  <div className="h-full w-[84%] rounded-full bg-gradient-to-r from-[#6C3BFF] to-[#00DDF1]" />
                </div>
              </div>

              {/* Floating Card 2: Top Right — Goal Alignment */}
              <div className="absolute top-6 right-0 sm:right-2 w-36 sm:w-44 p-3 rounded-2xl zn-glass-card zn-animate-float-alt">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-[#00DDF1]/15 text-[#0099AD] dark:text-[#00DDF1]">
                    <Target size={14} />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-[#47516D] dark:text-[#B9C4DE]">
                      Goal Alignment
                    </p>
                    <p className="text-sm font-bold text-[#111735] dark:text-white">
                      92% <span className="text-[10px] font-medium text-[#6C3BFF] dark:text-[#00DDF1]">On Track</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating Card 3: Bottom Left — Founder Score */}
              <div
                className="absolute bottom-4 left-0 sm:left-3 w-40 sm:w-46 p-3 rounded-2xl zn-glass-card zn-animate-float-alt"
                style={{ animationDelay: '-3s' }}
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
                  Strategic Index
                </p>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="zn-heading text-xl font-bold text-[#111735] dark:text-white">
                    7.2
                  </span>
                  <span className="text-[11px] font-semibold text-[#6C3BFF] dark:text-[#00DDF1]">
                    / 10 (Preview)
                  </span>
                </div>
              </div>

              {/* Floating Card 4: Bottom Right — AI Coach */}
              <div
                className="hidden sm:block absolute bottom-2 right-0 sm:right-2 w-48 p-3 rounded-2xl zn-glass-card zn-animate-float"
                style={{ animationDelay: '-2s' }}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <Cpu size={13} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6C3BFF] dark:text-[#00DDF1]">
                    AI Coach Insight
                  </span>
                </div>
                <p className="text-[11px] leading-snug text-[#47516D] dark:text-[#B9C4DE]">
                  &ldquo;Protect a 90-min deep work block before noon.&rdquo;
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
