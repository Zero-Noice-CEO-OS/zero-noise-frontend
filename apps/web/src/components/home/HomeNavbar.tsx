'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { ActionLink } from './HomeAction'
import { wordmark } from './HomeEnvironment'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import { ChevronRight, ChevronDown, Menu, X } from 'lucide-react'
import ThemeSwitch from '@/components/public-site/ThemeSwitch'

const PLATFORM_LINKS = [
  { label: 'All Features', href: '/features' },
  { label: 'Daily Command Center', href: '/features/daily-command-center' },
  { label: 'AI Coach', href: '/features/ai-coach' },
  { label: 'Capability Engine', href: '/features/capability-engine' },
  { label: 'Deep Work Sprints', href: '/features/deep-work' },
]

const RESOURCE_LINKS = [
  { label: 'Documentation', href: '/documentation' },
  { label: 'Blog', href: '/blog' },
  { label: 'FAQ', href: '/faq' },
  { label: 'About Us', href: '/about' },
]

export default function HomeNavbar({ publicPage = false }: { publicPage?: boolean }) {
  const path = usePathname().replace(/\/$/, '') || '/'
  const section = (id: string) => publicPage ? `/#${id}` : `#${id}`
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<'platform' | 'resources' | null>(null)
  const platformTrigger = useRef<HTMLButtonElement>(null)
  const resourceTrigger = useRef<HTMLButtonElement>(null)
  const mobileTrigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let previous = false
    const onScroll = () => {
      const scrolledNow = window.scrollY > 16
      if (scrolledNow === previous) return
      previous = scrolledNow
      setScrolled(scrolledNow)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileOpen) mobileTrigger.current?.focus()
        if (openDropdown === 'platform') platformTrigger.current?.focus()
        if (openDropdown === 'resources') resourceTrigger.current?.focus()
        setMobileOpen(false)
        setOpenDropdown(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen, openDropdown])

  return (
    <header
      data-scrolled={scrolled}
      className="zn-nav"
    >
      <div className="zn-nav-shell">
        <Link href="/" className="zn-nav-brand" aria-label="ZERØNOISE Home">
          <Image src={wordmark} alt="ZERØNOISE" priority unoptimized />
        </Link>
        <nav className="zn-nav-links" aria-label="Primary">
          <div
            className="relative"
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setOpenDropdown('platform')
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse' && !event.currentTarget.contains(document.activeElement)) setOpenDropdown(null)
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setOpenDropdown(null)
            }}
          >
            <button
              type="button"
              ref={platformTrigger}
              aria-controls="zn-platform-links"
              onClick={() => setOpenDropdown(openDropdown === 'platform' ? null : 'platform')}
              aria-expanded={openDropdown === 'platform'}
              data-active={path.startsWith('/features') && path !== '/features-requests'}
              className="px-3.5 py-2 rounded-xl text-sm font-medium text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white hover:bg-[#6C3BFF]/5 dark:hover:bg-white/5 transition-colors flex items-center gap-1"
            >
              Platform <ChevronDown size={14} className={`transition-transform ${openDropdown === 'platform' ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {openDropdown === 'platform' && (
                <motion.div
                  id="zn-platform-links"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full pt-2 w-56"
                >
                  <div className="rounded-2xl bg-white/95 dark:bg-[#151B38]/95 backdrop-blur-xl border border-[#6C3BFF]/15 dark:border-white/10 shadow-xl p-2 space-y-0.5">
                    {PLATFORM_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={path === item.href ? 'page' : undefined}
                        onClick={() => setOpenDropdown(null)}
                        className="block px-3 py-2 rounded-xl text-xs font-medium text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5 transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href={section('how-it-works')}
            className="px-3.5 py-2 rounded-xl text-sm font-medium text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white hover:bg-[#6C3BFF]/5 dark:hover:bg-white/5 transition-colors"
          >
            How It Works
          </Link>

          <Link
            href={section('pricing')}
            data-active={path.startsWith('/pricing/')}
            className="px-3.5 py-2 rounded-xl text-sm font-medium text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white hover:bg-[#6C3BFF]/5 dark:hover:bg-white/5 transition-colors"
          >
            Pricing
          </Link>

          <div
            className="relative"
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setOpenDropdown('resources')
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse' && !event.currentTarget.contains(document.activeElement)) setOpenDropdown(null)
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setOpenDropdown(null)
            }}
          >
            <button
              type="button"
              ref={resourceTrigger}
              aria-controls="zn-resource-links"
              onClick={() => setOpenDropdown(openDropdown === 'resources' ? null : 'resources')}
              aria-expanded={openDropdown === 'resources'}
              data-active={RESOURCE_LINKS.some((item) => path === item.href || path.startsWith(item.href + '/'))}
              className="px-3.5 py-2 rounded-xl text-sm font-medium text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white hover:bg-[#6C3BFF]/5 dark:hover:bg-white/5 transition-colors flex items-center gap-1"
            >
              Resources <ChevronDown size={14} className={`transition-transform ${openDropdown === 'resources' ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {openDropdown === 'resources' && (
                <motion.div
                  id="zn-resource-links"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full pt-2 w-48"
                >
                  <div className="rounded-2xl bg-white/95 dark:bg-[#151B38]/95 backdrop-blur-xl border border-[#6C3BFF]/15 dark:border-white/10 shadow-xl p-2 space-y-0.5">
                    {RESOURCE_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={path === item.href ? 'page' : undefined}
                        onClick={() => setOpenDropdown(null)}
                        className="block px-3 py-2 rounded-xl text-xs font-medium text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5 transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Right Actions */}
        <div className="zn-nav-actions">
          <ThemeSwitch />

          {user ? (
            <ActionLink
              href="/dashboard"
              size="compact" variant="primary" className="zn-nav-desktop-action"
            icon={<ChevronRight size={15} />}
              >
                {publicPage ? 'Enter Dashboard' : 'Enter Cockpit'}
            </ActionLink>
          ) : (
            <>
              <ActionLink
                href="/login"
                size="compact" variant="secondary" className="zn-nav-desktop-action"
              >
                Log In
              </ActionLink>
              <ActionLink
                href="/signup"
                size="compact" variant="primary" className="zn-nav-desktop-action"
              icon={<ChevronRight size={15} />}
              >
                {publicPage ? 'Start Free' : 'Get Started'}
              </ActionLink>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            ref={mobileTrigger}
            aria-controls="zn-mobile-navigation"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2.5 rounded-xl border border-[#6C3BFF]/20 dark:border-white/15 bg-white/70 dark:bg-[#151B38]/80 text-[#111735] dark:text-white"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="zn-mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden overflow-hidden bg-white/95 dark:bg-[#090D20]/96 backdrop-blur-2xl border-b border-[#6C3BFF]/15 dark:border-white/10"
          >
            <div className="px-5 py-5 space-y-4 max-h-[calc(100dvh-72px)] overflow-y-auto">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C3BFF] dark:text-[#00DDF1] px-2">
                  Navigation
                </p>
                <Link
                  href={section('capabilities')}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#111735] dark:text-white hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5"
                >
                  Platform Capabilities
                </Link>
                <Link
                  href={section('how-it-works')}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#111735] dark:text-white hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5"
                >
                  How It Works
                </Link>
                <Link
                  href={section('pricing')}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#111735] dark:text-white hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5"
                >
                  Pricing
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#6C3BFF]/10 dark:border-white/10">
                {RESOURCE_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={path === item.href ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-xl text-xs font-medium text-[#47516D] dark:text-[#B9C4DE] hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                {user ? (
                  <ActionLink
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    size="compact" variant="primary" className="zn-nav-drawer-action"
                  icon={<ChevronRight size={15} />}
              >
                {publicPage ? 'Enter Dashboard' : 'Enter Cockpit'}
                  </ActionLink>
                ) : (
                  <>
                    <ActionLink
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      size="compact" variant="secondary" className="zn-nav-drawer-action"
                    >
                      Log In
                    </ActionLink>
                    <ActionLink
                      href="/signup"
                      onClick={() => setMobileOpen(false)}
                      size="compact" variant="primary" className="zn-nav-drawer-action"
                    icon={<ChevronRight size={15} />}
              >
                {publicPage ? 'Start Free' : 'Get Started'}
                    </ActionLink>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
