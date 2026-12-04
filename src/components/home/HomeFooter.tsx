'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useAuth } from '@/context/AuthContext'
import { Linkedin, Github, ArrowUp, ArrowRight } from 'lucide-react'

const PRODUCT_LINKS = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'AI Coach', href: '/coach' },
  { label: 'Daily Command Center', href: '/activities' },
  { label: 'Capability Engine', href: '/skills' },
  { label: 'Deep Work', href: '/deep-work' },
  { label: 'Goal System', href: '/goals' },
  { label: 'Reviews', href: '/reviews' },
  { label: 'Roadmap', href: '/roadmap' },
]

const RESOURCE_LINKS = [
  { label: 'Documentation', href: '/documentation' },
  { label: 'Help Center', href: '/help' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Blog', href: '/blog' },
  { label: 'Release Notes', href: '/release-notes' },
  { label: 'Feature Requests', href: '/features-requests' },
  { label: 'Report a Bug', href: '/bug-report' },
  { label: 'Status', href: '/status' },
]

const COMPANY_LINKS = [
  { label: 'About Us', href: '/about' },
  { label: 'Our Mission', href: '/about#mission' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Security', href: '/security' },
  { label: 'Contact', href: '/contact' },
]

export default function HomeFooter() {
  const { user } = useAuth()
  const ctaTarget = user ? '/dashboard' : '/signup'

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="relative bg-[#EDF1FF]/90 dark:bg-[#060919] border-t border-[#6C3BFF]/15 dark:border-white/10 text-[#47516D] dark:text-[#B9C4DE]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#6C3BFF]/12 dark:border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block" aria-label="ZERØNOISE Home">
              <Image
                src="/images/zero-noise-logo.png"
                alt="ZERØNOISE"
                width={1024}
                height={170}
                unoptimized
                className="w-[155px] sm:w-[180px] h-auto object-contain select-none"
              />
            </Link>
            <p className="text-sm leading-relaxed max-w-sm">
              AI-powered Founder Performance System helping leaders eliminate operational noise and improve 1% every day.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={ctaTarget}
                className="px-4 py-2 rounded-xl zn-btn-primary text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
              >
                {user ? 'Enter Cockpit' : 'Start Free'} <ArrowRight size={13} />
              </Link>
              <Link
                href="/contact"
                className="px-4 py-2 rounded-xl border border-[#6C3BFF]/20 dark:border-white/15 bg-white/70 dark:bg-white/5 text-[#111735] dark:text-white text-xs font-semibold hover:border-[#6C3BFF]/45 transition-colors"
              >
                Contact Us
              </Link>
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="p-2.5 rounded-full bg-white/80 dark:bg-white/5 border border-[#6C3BFF]/15 dark:border-white/10 hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
              >
                <Linkedin size={15} />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="p-2.5 rounded-full bg-white/80 dark:bg-white/5 border border-[#6C3BFF]/15 dark:border-white/10 hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
              >
                <Github size={15} />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="p-2.5 rounded-full bg-white/80 dark:bg-white/5 border border-[#6C3BFF]/15 dark:border-white/10 hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Product Links */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="zn-heading text-xs font-bold uppercase tracking-wider text-[#111735] dark:text-white">
              Product
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="zn-heading text-xs font-bold uppercase tracking-wider text-[#111735] dark:text-white">
              Resources
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              {RESOURCE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="zn-heading text-xs font-bold uppercase tracking-wider text-[#111735] dark:text-white">
              Company
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              {COMPANY_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <span>© 2026 Zero Noise CEO OS. All rights reserved.</span>
            <span className="hidden sm:inline opacity-30">•</span>
            <span>Made for founders who compound performance every day.</span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="p-2.5 rounded-xl bg-white/80 dark:bg-white/5 border border-[#6C3BFF]/15 dark:border-white/10 text-[#111735] dark:text-white hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowUp size={14} />
            <span>Top</span>
          </button>
        </div>
      </div>
    </footer>
  )
}
