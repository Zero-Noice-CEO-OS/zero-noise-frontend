'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Brain, ShieldCheck, Timer, Cpu } from 'lucide-react'

interface AuthVisualPanelProps {
  headline: string
  highlightedWord: string
  description: string
  badgeLabel: string
  cardTitle: string
  cardBody: string
}

export default function AuthVisualPanel({
  headline,
  highlightedWord,
  description,
  badgeLabel,
  cardTitle,
  cardBody,
}: AuthVisualPanelProps) {
  return (
    <aside className="hidden lg:flex lg:w-[48%] xl:w-[52%] relative flex-col justify-between p-10 xl:p-14 overflow-hidden bg-[#EDF1FF] dark:bg-[#10162C] border-r border-[#6C3BFF]/12 dark:border-white/10">
      {/* Ambient Violet & Cyan Ribbons */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-20 w-[440px] h-[440px] rounded-full bg-[#6C3BFF]/20 dark:bg-[#6C3BFF]/28 blur-[120px] zn-auth-animate-wave"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-16 w-[420px] h-[420px] rounded-full bg-[#00DDF1]/18 dark:bg-[#00DDF1]/22 blur-[120px] zn-auth-animate-wave"
        style={{ animationDelay: '-7s' }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 800 320"
        fill="none"
        className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-auto opacity-55 dark:opacity-70"
      >
        <path
          d="M-20 250 C 160 150, 340 290, 520 190 C 660 110, 740 160, 820 120"
          stroke="url(#authWaveGrad)"
          strokeWidth="2"
        />
        <path
          d="M-20 285 C 190 195, 380 315, 560 225 C 690 160, 760 200, 820 175"
          stroke="url(#authWaveGrad)"
          strokeWidth="1.2"
          strokeDasharray="5 5"
        />
        <defs>
          <linearGradient id="authWaveGrad" x1="0" y1="0" x2="800" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6C3BFF" stopOpacity="0" />
            <stop offset="45%" stopColor="#8A65F7" stopOpacity="0.7" />
            <stop offset="85%" stopColor="#00DDF1" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#00DDF1" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Top: Exact Original Logo */}
      <div className="relative z-10">
        <Link href="/" aria-label="ZERØNOISE Home" className="inline-block">
          <Image
            src="/images/zero-noise-logo.png"
            alt="ZERØNOISE"
            width={1024}
            height={170}
            priority
            unoptimized
            className="w-[185px] xl:w-[210px] h-auto object-contain select-none"
          />
        </Link>
      </div>

      {/* Middle: Copy + Neural Core Visual */}
      <div className="relative z-10 my-auto space-y-7 max-w-xl">
        <div className="space-y-4">
          <h2
            className="zn-auth-heading font-bold text-[#111735] dark:text-[#F8FAFF] leading-[1.1]"
            style={{ fontSize: 'clamp(2.1rem, 3vw, 3.1rem)' }}
          >
            {headline}{' '}
            <span className="zn-auth-gradient-text">{highlightedWord}</span>
          </h2>
          <p className="text-sm xl:text-base text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
            {description}
          </p>
        </div>

        {/* Animated Neural Sphere & Capability Highlights */}
        <div className="grid grid-cols-12 gap-4 items-center">
          <div className="col-span-7 zn-auth-card rounded-[22px] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#6C3BFF]/12 dark:border-white/10 pb-2.5">
              <span className="text-xs font-bold text-[#111735] dark:text-white flex items-center gap-1.5">
                <Cpu size={14} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
                {cardTitle}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#6C3BFF]/12 dark:bg-[#00DDF1]/15 text-[#6C3BFF] dark:text-[#00DDF1]">
                {badgeLabel}
              </span>
            </div>
            <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
              {cardBody}
            </p>
            <div className="flex items-center gap-3 pt-1 text-[11px] font-semibold text-[#111735] dark:text-[#F8FAFF]">
              <span className="inline-flex items-center gap-1">
                <Timer size={12} className="text-[#6C3BFF] dark:text-[#00DDF1]" /> Deep Work
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck size={12} className="text-[#6C3BFF] dark:text-[#00DDF1]" /> Encrypted
              </span>
            </div>
          </div>

          <div className="col-span-5 flex items-center justify-center">
            <div className="relative w-32 h-32 xl:w-36 xl:h-36 rounded-full zn-auth-card flex flex-col items-center justify-center zn-auth-animate-float">
              <div className="absolute inset-2 rounded-full border border-dashed border-[#6C3BFF]/30 dark:border-[#00DDF1]/35" />
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#6C3BFF] via-[#5265F5] to-[#00DDF1] text-white flex items-center justify-center shadow-lg">
                <Brain size={22} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#6C3BFF] dark:text-[#00DDF1] mt-2">
                CEO OS
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="relative z-10 text-xs text-[#47516D] dark:text-[#B9C4DE]">
        © 2026 Zero Noise CEO OS. All rights reserved.
      </div>
    </aside>
  )
}
