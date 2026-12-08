'use client'
import { useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import Topbar from '@/components/Topbar'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import '@/components/app-shell.css'
import '@/components/workspace-layout.css'
import '@/components/workspace-responsive.css'
import { MotionConfig } from 'framer-motion'

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useTheme()
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const workspace = useRef<HTMLDivElement>(null)
  const requiresOnboarding = !!user && !user.onboardingCompletedAt

  useEffect(() => {
    if (isLoading) return
    if (!user) router.replace('/login')
    else if (requiresOnboarding) router.replace('/onboarding')
  }, [isLoading, user, requiresOnboarding, router])

  useEffect(() => {
    const frame = workspace.current
    const viewport = window.visualViewport
    if (!frame || !viewport) return
    function syncViewport() {
      if (!frame || !viewport) return
      if (viewport.scale === 1) frame.style.setProperty('--zn-visible-height', viewport.height + 'px')
      else frame.style.removeProperty('--zn-visible-height')
    }
    syncViewport()
    viewport.addEventListener('resize', syncViewport)
    return () => viewport.removeEventListener('resize', syncViewport)
  }, [isLoading, requiresOnboarding, user?.id])

  if (isLoading || !user || requiresOnboarding) return null

  return (
    <MotionConfig reducedMotion="user">
      <div ref={workspace} className="zn-app zn-workspace" data-collapsed={sidebarCollapsed} data-workspace-page={pathname.split('/')[1]}>
        <Sidebar />
        <div className="zn-workspace-area">
          <Topbar />
          <main id="workspace-content" tabIndex={-1} className="zn-workspace-main">
            {children}
          </main>
        </div>
      </div>
    </MotionConfig>
  )
}
