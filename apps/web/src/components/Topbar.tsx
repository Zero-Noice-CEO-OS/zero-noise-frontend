'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import ZeroNoiseLogo from '@/components/ZeroNoiseLogo'
import { Bell, Menu } from 'lucide-react'
import WorkspaceThemeSwitch from '@/components/WorkspaceThemeSwitch'
import WorkspaceSearch from '@/components/WorkspaceSearch'
import { useQuery } from '@tanstack/react-query'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import {
  useNotificationsList,
  useNotificationUpdates,
  useUnreadNotificationsCount,
  useMarkReadMutation,
  useMarkAllReadMutation,
} from '@/hooks/useNotifications'
import { subscriptionService } from '@/services/subscription-service'

export default function Topbar() {
  const [notifOpen, setNotifOpen] = useState(false)
  const pathname = usePathname()
  const notificationRoot = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setNotifOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!notifOpen) return
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !notificationRoot.current?.contains(event.target)) setNotifOpen(false)
    }
    document.addEventListener('pointerdown', dismissOutside)
    return () => document.removeEventListener('pointerdown', dismissOutside)
  }, [notifOpen])
  const { isMobileOpen, toggleMobileOpen } = useTheme()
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
  useNotificationUpdates()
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
        return { label: 'STARTER', color: 'bg-[#4f7cff] text-white' }
      case 'Founder Pro':
        return { label: 'PRO', color: 'bg-[#2563d9] text-white' }
      case 'Founder Elite':
        return { label: 'ELITE', color: 'bg-[#36d7ff] text-[#071120]' }
      case 'Lifetime Founder':
        return { label: 'LIFETIME', color: 'bg-gradient-to-r from-[#2563d9] to-[#36d7ff] text-white' }
      default:
        return null
    }
  }
  const planBadge = getBadgeDetails(activePlan)
  const notificationTrigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!notifOpen) return
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false)
        notificationTrigger.current?.focus()
      }
    }
    document.addEventListener('keydown', dismiss)
    return () => document.removeEventListener('keydown', dismiss)
  }, [notifOpen])

  return (
    <header className="zn-workspace-topbar">
      <a href="#workspace-content" className="zn-workspace-skip">Skip to content</a>
      <div className="zn-workspace-mobile-tools">
        <button type="button" onClick={toggleMobileOpen} className="zn-workspace-icon"
          aria-label={isMobileOpen ? 'Close navigation' : 'Open navigation'} aria-controls="workspace-sidebar" aria-expanded={isMobileOpen}>
          <Menu size={20} />
        </button>
        <Link href="/dashboard" aria-label="ZERØNOISE Dashboard"><ZeroNoiseLogo priority className="zn-workspace-logo" /></Link>
      </div>

      <WorkspaceSearch />
      <div className="zn-workspace-utilities">
        <WorkspaceThemeSwitch />

        <div ref={notificationRoot} className="relative">
          <button ref={notificationTrigger} type="button" onClick={() => setNotifOpen(!notifOpen)}
            aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
            aria-expanded={notifOpen} aria-controls="workspace-notifications" className="zn-workspace-icon zn-notification-trigger">
            <Bell size={18} aria-hidden="true" />
            {unreadCount > 0 && <span className="zn-unread-count" aria-hidden="true">{unreadCount}</span>}
          </button>

          {notifOpen && <>
            <section id="workspace-notifications" aria-label="Notifications" className="zn-workspace-popover zn-notifications">
              <div className="zn-popover-heading">
                <h2>Notifications</h2>
                {unreadCount > 0 && <button type="button" className="zn-workspace-text-action" onClick={handleMarkAllRead}
                  disabled={markAllReadMutation.isPending}>Mark all read</button>}
              </div>
              <div className="zn-notifications-list">
                {listQuery.isPending && <p role="status">Loading notifications…</p>}
                {listQuery.isError && <p role="alert">Could not load notifications. <button type="button" onClick={() => listQuery.refetch()}>Retry</button></p>}
                {!listQuery.isPending && !listQuery.isError && notifications.length === 0 && <p>No notifications found.</p>}
                {notifications.map((item) => {
                  const content = <><strong>{item.title}</strong><span>{item.message}</span></>
                  return item.status === 'UNREAD'
                    ? <button key={item.id} type="button" className="zn-notification" data-unread onClick={() => handleMarkRead(item.id)}>{content}</button>
                    : <div key={item.id} className="zn-notification">{content}</div>
                })}
              </div>
            </section>
          </>}
        </div>

        <Link href="/settings" className="zn-profile-link" aria-label="Profile & Settings">
          {avatar ? <img src={avatar} alt="" className="zn-workspace-avatar" /> : <span className="zn-workspace-avatar">{initials}</span>}
          {planBadge && <span className={`zn-workspace-plan ${planBadge.color}`}>{planBadge.label}</span>}
        </Link>
      </div>
    </header>
  )
}
