'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, ChevronRight, CircleHelp, Ellipsis, Headphones, Moon, Sun } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import ZeroNoiseLogo from '@/components/ZeroNoiseLogo'
import MobileSplash from '@/components/mobile/MobileSplash'

export default function MobileWelcome() {
  const router = useRouter()
  const { user } = useAuth()
  const { theme, toggle } = useTheme()

  useEffect(() => {
    if (user) router.replace(user.onboardingCompletedAt ? '/dashboard' : '/onboarding')
  }, [router, user])

  useEffect(() => {
    if (!window.isSecureContext || !('serviceWorker' in navigator)) return
    const entry = window.location.pathname.replace(/\/mobile\/?$/, '/')
    const worker = new URL('notification-worker.js', new URL(entry, window.location.origin))
    navigator.serviceWorker.register(worker).catch(() => {
      // Settings can retry registration when the user enables push.
    })
  }, [])

  if (user) return <MobileSplash launch />

  return (
    <main className="zn-mobile-welcome zn-mobile-atmosphere">
      <header className="zn-mobile-welcome-bar">
        <button type="button" className="zn-mobile-round" aria-label="Dark theme" role="switch"
          aria-checked={theme === 'dark'} onClick={toggle}>
          {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <details className="zn-mobile-help">
          <summary className="zn-mobile-round" aria-label="Support links"><Ellipsis size={22} /></summary>
          <nav aria-label="Support">
            <Link href="/faq"><CircleHelp size={18} />FAQs<ChevronRight size={16} /></Link>
            <Link href="/help"><Headphones size={18} />Help Center<ChevronRight size={16} /></Link>
          </nav>
        </details>
      </header>
      <div className="zn-mobile-welcome-copy">
        <ZeroNoiseLogo priority className="zn-mobile-wordmark" />
        <h1>Welcome to<br />ZERO NOISE</h1>
        <p>Your AI-powered executive operating system for focus, growth, and execution.</p>
        <div className="zn-mobile-welcome-actions">
          <Link href="/signup" className="zn-mobile-primary">Get Started <ArrowRight size={19} /></Link>
          <Link href="/login" className="zn-mobile-secondary">Log In</Link>
          <Link href="/" className="zn-mobile-public-link">Explore ZERO NOISE <ChevronRight size={16} /></Link>
        </div>
      </div>
    </main>
  )
}
