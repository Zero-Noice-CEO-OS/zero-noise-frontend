'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Bell, Sun, Moon, Menu } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import {
  useNotificationsList,
  useUnreadNotificationsCount,
  useMarkReadMutation,
  useMarkAllReadMutation,
} from '@/hooks/useNotifications'
import { subscriptionService } from '@/services/subscription-service'

export default function Topbar() {
  const [notifOpen, setNotifOpen] = useState(false)
  const { theme, toggle, sidebarCollapsed, toggleSidebar, toggleMobileOpen } = useTheme()
  const { user } = useAuth()
  const [avatar, setAvatar] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    setAvatar(localStorage.getItem(`avatar_${user.id}`))
    const handleStorageChange = () => {
      setAvatar(localStorage.getItem(`avatar_${user.id}`))
    }
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [user])

  const countQuery = useUnreadNotificationsCount()
  const listQuery = useNotificationsList({ page: 1, limit: 5 })
  const markReadMutation = useMarkReadMutation()
  const markAllReadMutation = useMarkAllReadMutation()

  const subQuery = useQuery({
    queryKey: ['subscription-details'],
    queryFn: () => subscriptionService.getDetails(),
    enabled: !!user,
  })

  const activePlan = subQuery.data?.subscription?.plan || 'Free'
  const unreadCount = countQuery.data?.count ?? 0
  const notifications = listQuery.data?.data ?? []

  const [notifiedIds, setNotifiedIds] = useState<string[]>([])
  useEffect(() => {
    if (
      notifications.length > 0 &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      notifications.forEach((item) => {
        if (item.status === 'UNREAD' && !notifiedIds.includes(item.id)) {
          new Notification(item.title, { body: item.message })
          setNotifiedIds((prev) => [...prev, item.id])
        }
      })
    }
  }, [notifications, notifiedIds])

  const handleMarkRead = async (id: string) => {
    try {
      await markReadMutation.mutateAsync(id)
    } catch (e) {
      console.error(e)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await markAllReadMutation.mutateAsync()
    } catch (e) {
      console.error(e)
    }
  }

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 1)
    : 'Z'

  const getBadgeDetails = (plan: string) => {
    switch (plan) {
      case 'Starter':
        return { label: 'STARTER', color: 'bg-[#5265F5] text-white' }
      case 'Founder Pro':
        return { label: 'PRO', color: 'bg-[#6C3BFF] text-white' }
      case 'Founder Elite':
        return { label: 'ELITE', color: 'bg-[#00DDF1] text-[#090D20]' }
      case 'Lifetime Founder':
        return { label: 'LIFETIME', color: 'bg-gradient-to-r from-[#8A35F7] to-[#00DDF1] text-white' }
      default:
        return null
    }
  }

  const planBadge = getBadgeDetails(activePlan)

  return (
    <header
      className={`fixed top-0 right-0 h-16 bg-white/80 dark:bg-[#090D20]/82 backdrop-blur-xl border-b border-[#6C3BFF]/12 dark:border-white/10 flex items-center justify-between px-4 sm:px-6 z-30 transition-all duration-300 ${
        sidebarCollapsed ? 'md:left-20 left-0' : 'md:left-64 left-0'
      }`}
    >
      {/* Left: Hamburger / Collapse Toggle */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            if (window.innerWidth < 768) {
              toggleMobileOpen()
            } else {
              toggleSidebar()
            }
          }}
          aria-label="Toggle navigation menu"
          title="Toggle Menu"
          className="p-2 rounded-xl border border-[#6C3BFF]/15 dark:border-white/10 bg-white/70 dark:bg-[#151B38]/70 text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
        >
          <Menu size={18} />
        </button>
      </div>

      {/* Center: Exact Original Logo */}
      <Link
        href="/dashboard"
        className="absolute left-1/2 -translate-x-1/2 flex items-center md:hidden"
        aria-label="ZERØNOISE Dashboard"
      >
        <Image
          src="/images/zero-noise-logo.png"
          alt="ZERØNOISE"
          width={1024}
          height={170}
          priority
          unoptimized
          className="w-[132px] h-auto object-contain select-none"
        />
      </Link>

      {/* Right: Theme Pill Toggle, Notifications, Avatar */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Sun / Moon Pill Toggle */}
        <button
          type="button"
          onClick={toggle}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex items-center gap-1.5 p-1.5 rounded-full border border-[#6C3BFF]/20 dark:border-white/15 bg-[#EDF1FF] dark:bg-[#151B38] transition-colors"
        >
          <span
            className={`p-1.5 rounded-full transition-all ${
              theme === 'light'
                ? 'bg-white text-[#6C3BFF] shadow-sm'
                : 'text-[#B9C4DE]/60'
            }`}
          >
            <Sun size={14} />
          </span>
          <span
            className={`p-1.5 rounded-full transition-all ${
              theme === 'dark'
                ? 'bg-[#6C3BFF] text-white shadow-sm'
                : 'text-[#47516D]/60'
            }`}
          >
            <Moon size={14} />
          </span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen(!notifOpen)}
            aria-label="Notifications"
            className="p-2 rounded-full border border-[#6C3BFF]/15 dark:border-white/12 bg-white/80 dark:bg-[#151B38]/80 text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] relative transition-colors"
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-[#6C3BFF] dark:bg-[#00DDF1] text-white dark:text-[#090D20] text-[9px] font-extrabold px-1.5 py-0.5 rounded-full leading-none">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-12 w-[calc(100vw-32px)] sm:w-80 bg-white dark:bg-[#151B38] border border-[#6C3BFF]/20 dark:border-white/12 rounded-2xl shadow-xl py-3 z-50 overflow-hidden"
                >
                  <div className="flex items-center justify-between px-4 pb-2.5 border-b border-[#6C3BFF]/10 dark:border-white/10">
                    <span className="text-xs font-bold text-[#111735] dark:text-white uppercase tracking-wider">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        disabled={markAllReadMutation.isPending}
                        className="text-[11px] text-[#6C3BFF] dark:text-[#00DDF1] font-semibold hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-[300px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] italic text-center py-8">
                        No notifications found.
                      </p>
                    ) : (
                      notifications.map((item) => {
                        const isUnread = item.status === 'UNREAD'
                        return (
                          <div
                            key={item.id}
                            onClick={() => isUnread && handleMarkRead(item.id)}
                            className={`px-4 py-3 border-b border-[#6C3BFF]/10 dark:border-white/8 last:border-0 hover:bg-[#F7F8FF] dark:hover:bg-white/5 transition-colors cursor-pointer ${
                              isUnread ? 'bg-[#6C3BFF]/6 dark:bg-[#6C3BFF]/15 border-l-2 border-l-[#6C3BFF] dark:border-l-[#00DDF1]' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-bold text-[#111735] dark:text-white line-clamp-1">
                                {item.title}
                              </p>
                              {isUnread && (
                                <span className="w-2 h-2 rounded-full bg-[#6C3BFF] dark:bg-[#00DDF1] shrink-0 mt-1" />
                              )}
                            </div>
                            <p className="text-[11px] text-[#47516D] dark:text-[#B9C4DE] mt-1 leading-relaxed">
                              {item.message}
                            </p>
                          </div>
                        )
                      })
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Avatar */}
        <Link href="/settings" className="relative focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6C3BFF] rounded-full">
          {avatar ? (
            <img
              src={avatar}
              alt="Profile Avatar"
              className="w-9 h-9 rounded-full object-cover border border-[#6C3BFF]/25 dark:border-white/15"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6C3BFF]/15 to-[#00DDF1]/15 text-[#6C3BFF] dark:text-[#00DDF1] flex items-center justify-center font-bold text-xs border border-[#6C3BFF]/25 dark:border-[#00DDF1]/30">
              {initials}
            </div>
          )}
          {planBadge && (
            <span
              className={`absolute -top-1.5 -right-1.5 text-[7px] font-extrabold px-1.5 py-0.5 rounded-full shadow-sm tracking-wider select-none ${planBadge.color}`}
            >
              {planBadge.label}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}
