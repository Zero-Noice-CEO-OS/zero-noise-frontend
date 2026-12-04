'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import { Sun, Moon, ChevronRight, ChevronDown, Menu, X } from 'lucide-react'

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

export default function HomeNavbar() {
  const { theme, toggle } = useTheme()
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<'platform' | 'resources' | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false)
        setOpenDropdown(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 dark:bg-[#090D20]/82 backdrop-blur-xl border-b border-[#6C3BFF]/15 dark:border-white/10 shadow-sm'
          : 'bg-white/45 dark:bg-[#090D20]/45 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto h-[72px] lg:h-[76px] px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
        {/* Original ZERØNOISE Logo — No background, no box, no modification */}
        <Link
          href="/"
          className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3BFF] rounded-lg"
          aria-label="ZERØNOISE Home"
        >
          <Image
            src="/images/zero-noise-logo.png"
            alt="ZERØNOISE"
            width={1024}
            height={170}
            priority
            unoptimized
            className="w-[140px] sm:w-[168px] lg:w-[196px] 2xl:w-[240px] h-auto object-contain select-none"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Primary">
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('platform')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'platform' ? null : 'platform')}
              aria-expanded={openDropdown === 'platform'}
              className="px-3.5 py-2 rounded-xl text-sm font-medium text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white hover:bg-[#6C3BFF]/5 dark:hover:bg-white/5 transition-colors flex items-center gap-1"
            >
              Platform <ChevronDown size={14} className={`transition-transform ${openDropdown === 'platform' ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {openDropdown === 'platform' && (
                <motion.div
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

          <a
            href="#how-it-works"
            className="px-3.5 py-2 rounded-xl text-sm font-medium text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white hover:bg-[#6C3BFF]/5 dark:hover:bg-white/5 transition-colors"
          >
            How It Works
          </a>

          <a
            href="#pricing"
            className="px-3.5 py-2 rounded-xl text-sm font-medium text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white hover:bg-[#6C3BFF]/5 dark:hover:bg-white/5 transition-colors"
          >
            Pricing
          </a>

          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('resources')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'resources' ? null : 'resources')}
              aria-expanded={openDropdown === 'resources'}
              className="px-3.5 py-2 rounded-xl text-sm font-medium text-[#47516D] dark:text-[#B9C4DE] hover:text-[#111735] dark:hover:text-white hover:bg-[#6C3BFF]/5 dark:hover:bg-white/5 transition-colors flex items-center gap-1"
            >
              Resources <ChevronDown size={14} className={`transition-transform ${openDropdown === 'resources' ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {openDropdown === 'resources' && (
                <motion.div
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
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="p-2.5 rounded-full border border-[#6C3BFF]/20 dark:border-white/15 bg-white/70 dark:bg-[#151B38]/80 text-[#47516D] dark:text-[#F8FAFF] hover:border-[#6C3BFF]/50 dark:hover:border-[#00DDF1]/50 transition-all"
          >
            {theme === 'dark' ? (
              <Sun size={16} className="text-[#00DDF1]" />
            ) : (
              <Moon size={16} className="text-[#6C3BFF]" />
            )}
          </button>

          {user ? (
            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white zn-btn-primary shadow-md"
            >
              Enter Cockpit <ChevronRight size={15} />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-flex px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#111735] dark:text-[#F8FAFF] border border-[#6C3BFF]/20 dark:border-white/15 hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5 transition-all"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white zn-btn-primary shadow-md"
              >
                Get Started <ChevronRight size={15} />
              </Link>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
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
                <a
                  href="#capabilities"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#111735] dark:text-white hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5"
                >
                  Platform Capabilities
                </a>
                <a
                  href="#how-it-works"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#111735] dark:text-white hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5"
                >
                  How It Works
                </a>
                <a
                  href="#pricing"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#111735] dark:text-white hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5"
                >
                  Pricing
                </a>
                <a
                  href="#faq"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#111735] dark:text-white hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5"
                >
                  FAQ
                </a>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#6C3BFF]/10 dark:border-white/10">
                {RESOURCE_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-xl text-xs font-medium text-[#47516D] dark:text-[#B9C4DE] hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                {user ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="w-full py-3 rounded-xl text-center text-sm font-semibold text-white zn-btn-primary flex items-center justify-center gap-1.5"
                  >
                    Enter Cockpit <ChevronRight size={15} />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="w-full py-3 rounded-xl text-center text-sm font-semibold text-[#111735] dark:text-white border border-[#6C3BFF]/25 dark:border-white/15"
                    >
                      Log In
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="w-full py-3 rounded-xl text-center text-sm font-semibold text-white zn-btn-primary flex items-center justify-center gap-1.5"
                    >
                      Get Started <ChevronRight size={15} />
                    </Link>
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
