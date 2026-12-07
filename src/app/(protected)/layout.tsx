'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import Topbar from '@/components/Topbar'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import '@/components/app-shell.css'
import '@/components/workspace-layout.css'

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useTheme()
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const requiresOnboarding = !!user && !user.onboardingCompletedAt

  useEffect(() => {
    if (isLoading) return
    if (!user) router.replace('/login')
    else if (requiresOnboarding) router.replace('/onboarding')
  }, [isLoading, user, requiresOnboarding, router])

  if (isLoading || !user || requiresOnboarding) return null

  return (
    <div className="zn-app min-h-screen relative overflow-x-clip transition-colors duration-300">
      {/* Subtle Ambient Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 right-0 w-[420px] h-[420px] rounded-full bg-[#6C3BFF]/10 dark:bg-[#6C3BFF]/18 blur-[120px] -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-1/4 w-[380px] h-[380px] rounded-full bg-[#00DDF1]/8 dark:bg-[#00DDF1]/12 blur-[120px] -z-10"
      />

      <Sidebar />
      <div className={`transition-all duration-300 ${sidebarCollapsed ? 'md:pl-20' : 'md:pl-64'}`}>
        <Topbar />
        <main id="workspace-content" className="p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto space-y-6 sm:space-y-8">
          {children}
        </main>
      </div>
    </div>
  )
}
