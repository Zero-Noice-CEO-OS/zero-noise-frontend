'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import {
  LayoutDashboard,
  Activity,
  Brain,
  Timer,
  Target,
  ClipboardCheck,
  Bot,
  Settings,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  User,
  LogOut,
} from 'lucide-react'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/activities', label: 'Activities', icon: Activity },
  { href: '/skills', label: 'Skills', icon: Brain },
  { href: '/deep-work', label: 'Deep Work', icon: Timer },
  { href: '/goals', label: 'Goals', icon: Target },
  { href: '/reviews', label: 'Reviews', icon: ClipboardCheck },
  { href: '/coach', label: 'Coach', icon: Bot },
  { href: '/subscription', label: 'Subscription', icon: User },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { sidebarCollapsed, toggleSidebar, isMobileOpen, setMobileOpen } = useTheme()
  const { user, logout } = useAuth()
  const [profileOpen, setProfileOpen] = useState(false)
  const [avatar, setAvatar] = useState<string | null>(null)
  const [isMobileViewport, setIsMobileViewport] = useState(false)

  useEffect(() => {
    const check = () => setIsMobileViewport(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  useEffect(() => {
    if (!user) return
    setAvatar(localStorage.getItem(`avatar_${user.id}`))

    const handleStorageChange = () => {
      setAvatar(localStorage.getItem(`avatar_${user.id}`))
    }
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [user])

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'ZN'

  const showExpanded = isMobileViewport || !sidebarCollapsed

  return (
    <>
      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#090D20]/60 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed left-0 top-0 h-full border-r border-[#6C3BFF]/15 dark:border-white/10 bg-white/95 dark:bg-[#10162C]/95 backdrop-blur-xl flex flex-col z-50 transition-all duration-300 ${
          isMobileViewport ? 'w-64' : sidebarCollapsed ? 'w-20' : 'w-64'
        } ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        {/* Logo & Collapse Header */}
        <div className="h-16 px-4 shrink-0 flex items-center justify-between relative border-b border-[#6C3BFF]/10 dark:border-white/10">
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center ${showExpanded ? 'justify-start' : 'justify-center w-full'}`}
            aria-label="ZERØNOISE Dashboard"
          >
            <Image
              src="/images/zero-noise-logo.png"
              alt="ZERØNOISE"
              width={1024}
              height={170}
              priority
              unoptimized
              className={`${
                showExpanded ? 'w-[148px]' : 'w-[52px]'
              } h-auto object-contain select-none transition-all duration-200`}
            />
          </Link>

          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:flex absolute -right-3 top-5 w-6 h-6 bg-white dark:bg-[#151B38] border border-[#6C3BFF]/25 dark:border-white/15 rounded-full items-center justify-center shadow-sm hover:scale-110 transition-all text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1]"
          >
            {sidebarCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
          </button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 min-h-0 px-3 py-4 space-y-1 overflow-y-auto scrollbar-none" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/')
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={!showExpanded ? item.label : undefined}
                className="block relative"
              >
                <div
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 group ${
                    active
                      ? 'bg-gradient-to-r from-[#6C3BFF]/14 via-[#5265F5]/10 to-[#00DDF1]/10 dark:from-[#6C3BFF]/28 dark:to-[#00DDF1]/15 border border-[#6C3BFF]/25 dark:border-[#00DDF1]/30 text-[#111735] dark:text-white shadow-sm'
                      : 'text-[#47516D] dark:text-[#B9C4DE] hover:bg-[#6C3BFF]/6 dark:hover:bg-white/5 hover:text-[#111735] dark:hover:text-white border border-transparent'
                  } ${!showExpanded ? 'justify-center px-0' : ''}`}
                >
                  {active && (
                    <span className="absolute left-0.5 top-2.5 bottom-2.5 w-1 rounded-full bg-gradient-to-b from-[#6C3BFF] to-[#00DDF1]" />
                  )}

                  <Icon
                    size={19}
                    strokeWidth={active ? 2.2 : 1.8}
                    className={`shrink-0 transition-colors ${
                      active
                        ? 'text-[#6C3BFF] dark:text-[#00DDF1]'
                        : 'text-[#47516D] dark:text-[#B9C4DE] group-hover:text-[#6C3BFF] dark:group-hover:text-[#00DDF1]'
                    }`}
                  />

                  {showExpanded && <span className="truncate">{item.label}</span>}
                </div>
              </Link>
            )
          })}
        </nav>

        {/* CEO Score Sparkline Card */}
        {showExpanded && (
          <div className="mx-3.5 my-2 p-3.5 shrink-0 rounded-2xl bg-[#F7F8FF] dark:bg-[#151B38]/90 border border-[#6C3BFF]/15 dark:border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#47516D] dark:text-[#B9C4DE]">CEO Score</span>
              <span className="text-[#0099AD] dark:text-[#00DDF1] font-bold flex items-center gap-0.5">
                <TrendingUp size={12} /> Active
              </span>
            </div>
            <div className="h-9 w-full">
              <svg viewBox="0 0 100 30" className="w-full h-full stroke-current fill-none text-[#6C3BFF] dark:text-[#00DDF1]">
                <path
                  d="M0,25 Q15,10 30,20 T60,5 T90,15 L100,10"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        )}

        {/* User Profile Footer */}
        <div className="p-3.5 shrink-0 border-t border-[#6C3BFF]/10 dark:border-white/10 relative">
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            className={`flex items-center gap-3 w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3BFF] rounded-xl p-1 ${
              !showExpanded ? 'justify-center' : ''
            }`}
          >
            {avatar ? (
              <img
                src={avatar}
                alt={user?.name || 'User Avatar'}
                className="w-9 h-9 rounded-full shrink-0 object-cover border border-[#6C3BFF]/25 dark:border-white/15"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6C3BFF]/15 to-[#00DDF1]/15 flex items-center justify-center text-[#6C3BFF] dark:text-[#00DDF1] shrink-0 border border-[#6C3BFF]/25 dark:border-[#00DDF1]/30 font-bold text-xs">
                {initials}
              </div>
            )}
            {showExpanded && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#111735] dark:text-white truncate">
                  {user?.name || 'Founder'}
                </p>
                <p className="text-[11px] text-[#47516D] dark:text-[#B9C4DE] truncate">
                  {user?.role || 'CEO OS'}
                </p>
              </div>
            )}
          </button>

          <AnimatePresence>
            {profileOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute bottom-16 left-3 right-3 bg-white dark:bg-[#151B38] border border-[#6C3BFF]/20 dark:border-white/12 rounded-2xl shadow-xl py-1.5 z-50 overflow-hidden"
                >
                  <Link
                    href="/settings"
                    onClick={() => {
                      setProfileOpen(false)
                      setMobileOpen(false)
                    }}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#111735] dark:text-white hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5 transition-colors"
                  >
                    <User size={14} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
                    Profile &amp; Settings
                  </Link>
                  <div className="h-px bg-[#6C3BFF]/10 dark:bg-white/10 my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      setMobileOpen(false)
                      logout()
                    }}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 w-full text-left transition-colors"
                  >
                    <LogOut size={14} />
                    Log Out
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </aside>
    </>
  )
}
