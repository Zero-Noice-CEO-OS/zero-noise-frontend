'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, ChevronDown, ChevronRight, CircleHelp, Ellipsis, Globe, LogOut, TrendingUp, User, X } from 'lucide-react'
import ZeroNoiseLogo from '@/components/ZeroNoiseLogo'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import { useDashboardSummary, useDashboardAnalytics } from '@/hooks/useDashboard'

import Modal from '@/components/Modal'
import { drawerMedia, isWorkspaceRoute, isWorkspaceSection, mobileDockRoutes, workspaceRoutes, workspaceTools } from './workspace-navigation'

export default function Sidebar() {
  const pathname = usePathname()
  const { sidebarCollapsed, toggleSidebar, isMobileOpen, setMobileOpen } = useTheme()
  const { user, logout } = useAuth()
  const [profileOpen, setProfileOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [avatar, setAvatar] = useState<string | null>(null)
  const nav = useRef<HTMLElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const profile = useRef<HTMLButtonElement>(null)
  const collapse = useRef<HTMLButtonElement>(null)
  const expand = useRef<HTMLButtonElement>(null)
  const summary = useDashboardSummary()
  const analytics = useDashboardAnalytics()

  useEffect(() => {
    if (!user) return
    const readAvatar = () => setAvatar(localStorage.getItem(`avatar_${user.id}`))
    readAvatar()
    window.addEventListener('storage', readAvatar)
    return () => window.removeEventListener('storage', readAvatar)
  }, [user])

  useEffect(() => {
    if (!isMobileOpen || !matchMedia(drawerMedia).matches) return
    const previous = document.activeElement
    close.current?.focus()
    return () => { if (previous instanceof HTMLElement) previous.focus() }
  }, [isMobileOpen])

  useEffect(() => {
    if (!isMobileOpen && !profileOpen) return
    const mobile = matchMedia(drawerMedia)
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (profileOpen) { setProfileOpen(false); profile.current?.focus() }
        else setMobileOpen(false)
      }
      if (event.key !== 'Tab' || !isMobileOpen || !mobile.matches) return
      const controls = Array.from(nav.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])
        .filter((control) => control.getClientRects().length > 0)
      const boundary = event.shiftKey ? controls.at(0) : controls.at(-1)
      if (document.activeElement === boundary) {
        event.preventDefault()
        const opposite = event.shiftKey ? controls.at(-1) : controls.at(0)
        opposite?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isMobileOpen, profileOpen, setMobileOpen])

  useEffect(() => {
    setProfileOpen(false)
    setMobileOpen(false)
  }, [pathname, setMobileOpen])

  const initials = user?.name?.split(/\s+/).map((name) => name[0]).join('').toUpperCase().slice(0, 2) || 'ZN'
  const currentScore = summary.data?.currentCeoScore
  const trend = analytics.data?.ceoScoreTrend ?? []
  const points = trend.map(({ score }, index) => `${4 + index * 152 / Math.max(trend.length - 1, 1)},${42 - Math.min(100, Math.max(0, score)) * .38}`).join(' ')

  function closeMenus() {
    setProfileOpen(false)
    setMobileOpen(false)
  }

  function toggleNavigation() {
    toggleSidebar()
    requestAnimationFrame(() => (sidebarCollapsed ? collapse : expand).current?.focus())
  }

  return (
    <>
      {isMobileOpen && <div className="zn-workspace-scrim" onClick={closeMenus} aria-hidden="true" />}
      <aside id="workspace-sidebar" ref={nav} className="zn-workspace-sidebar" data-open={isMobileOpen}>
        <div className="zn-workspace-brand">
          <button ref={collapse} type="button" className="zn-brand-collapse" onClick={toggleNavigation} aria-label="Collapse sidebar">
            <ZeroNoiseLogo priority className="zn-workspace-logo" />
          </button>
          <Link href="/dashboard" onClick={closeMenus} className="zn-brand-mobile" aria-label="ZERØNOISE Dashboard">
            <ZeroNoiseLogo priority className="zn-workspace-logo" />
          </Link>
          <span className="zn-brand-mark" aria-hidden="true"><ZeroNoiseLogo className="zn-workspace-logo" /></span>
          <button ref={expand} type="button" className="zn-brand-expand zn-workspace-icon" onClick={toggleNavigation} aria-label="Expand sidebar" title="Expand sidebar">
            <ChevronRight size={18} />
          </button>
          <button ref={close} type="button" className="zn-sidebar-close zn-workspace-icon" onClick={closeMenus} aria-label="Close navigation">
            <X size={19} />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="zn-workspace-links">
          {workspaceRoutes.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={closeMenus} className="zn-workspace-link"
              aria-current={isWorkspaceSection(pathname, href) ? 'page' : undefined}
              aria-label={label} data-tooltip={label}>
              <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              <span className="zn-sidebar-label">{label}</span>
            </Link>
          ))}
          {workspaceTools.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={closeMenus} className="zn-workspace-link zn-drawer-extra"
              aria-current={isWorkspaceRoute(pathname, href) ? 'page' : undefined}>
              <Icon size={19} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span>
            </Link>
          ))}
          <div className="zn-installed-resources">
            <Link href="/documentation" onClick={closeMenus} className="zn-workspace-link"><BookOpen size={19} aria-hidden="true" />Documentation</Link>
            <Link href="/help" onClick={closeMenus} className="zn-workspace-link"><CircleHelp size={19} aria-hidden="true" />Help Center</Link>
            <Link href="/" onClick={closeMenus} className="zn-workspace-link"><Globe size={19} aria-hidden="true" />Public Website</Link>
          </div>
        </nav>

        <div className="zn-sidebar-bottom">
          <div className="zn-sidebar-telemetry">
            <div className="flex items-center justify-between gap-2">
              <span>CEO Score</span>
              <span className="zn-sidebar-active"><TrendingUp size={13} aria-hidden="true" /> Active</span>
            </div>
            <div className="zn-sidebar-score">{currentScore ?? '—'}<span> / 100</span></div>
            {trend.length > 1 && <svg viewBox="0 0 160 46" aria-hidden="true" className="zn-sidebar-trend">
              <defs><linearGradient id="sidebar-trend"><stop stopColor="var(--zn-cyan)" /><stop offset="1" stopColor="var(--zn-highlight)" /></linearGradient></defs>
              <polyline points={points} stroke="url(#sidebar-trend)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" fill="none" />
            </svg>}
          </div>

          <div className="zn-sidebar-profile">
            <button ref={profile} type="button" aria-label="Profile menu" aria-expanded={profileOpen}
              aria-controls="workspace-profile-menu" className="zn-profile-trigger" onClick={() => setProfileOpen(!profileOpen)}>
              {avatar ? <img src={avatar} alt="" className="zn-workspace-avatar" /> : <span className="zn-workspace-avatar">{initials}</span>}
              <span className="zn-sidebar-label min-w-0">
                <strong className="block truncate">{user?.name || 'Founder'}</strong>
                <small className="block truncate">{user?.role || 'CEO OS'}</small>
              </span>
              <ChevronDown size={15} className="zn-sidebar-label ml-auto shrink-0" aria-hidden="true" />
            </button>
            {profileOpen && <>
              <div className="zn-popover-dismiss" onClick={() => setProfileOpen(false)} aria-hidden="true" />
              <div id="workspace-profile-menu" className="zn-workspace-popover zn-profile-menu">
                <Link href="/settings" onClick={closeMenus}><User size={16} /> Profile &amp; Settings</Link>
                <button type="button" onClick={() => { closeMenus(); setLogoutOpen(true) }}><LogOut size={16} /> Log Out</button>
              </div>
            </>}
          </div>
        </div>
      </aside>
      {[
        { className: 'zn-browser-dock', routes: workspaceRoutes.filter(({ dock }) => dock) },
        { className: 'zn-installed-dock', routes: mobileDockRoutes },
      ].map(({ className, routes }) => (
        <nav key={className} className={`zn-mobile-dock ${className}`} aria-label="Quick navigation">
          {routes.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={closeMenus} aria-current={isWorkspaceRoute(pathname, href) ? 'page' : undefined}>
              <Icon size={20} aria-hidden="true" /><span>{label}</span>
            </Link>
          ))}
          <button type="button" aria-controls="workspace-sidebar" aria-expanded={isMobileOpen}
            data-current={!routes.some(({ href }) => isWorkspaceRoute(pathname, href)) || undefined}
            onClick={() => setMobileOpen(!isMobileOpen)}>
            <Ellipsis size={20} aria-hidden="true" /><span>More</span>
          </button>
        </nav>
      ))}
      <Modal open={logoutOpen} onClose={() => setLogoutOpen(false)} title="Log out?" size="compact" footer={
        <div className="flex justify-end gap-2">
          <button type="button" className="zn-app-btn-secondary px-4 py-2" onClick={() => setLogoutOpen(false)}>Cancel</button>
          <button type="button" className="zn-app-btn-primary px-4 py-2" onClick={() => { setLogoutOpen(false); logout() }}>Log Out</button>
        </div>
      }><p>You’ll need to sign in again to access your workspace.</p></Modal>
    </>
  )
}
