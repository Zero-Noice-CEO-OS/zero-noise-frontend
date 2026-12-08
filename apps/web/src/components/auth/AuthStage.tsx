'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import ZeroNoiseLogo from '@/components/ZeroNoiseLogo'
import SiteEnvironment from '@/components/public-site/SiteEnvironment'
import ThemeSwitch from '@/components/public-site/ThemeSwitch'
import type { SceneLocation } from '@/components/public-site/site-scene'
import './auth.css'

type BackControl =
  | { href: string; label: string }
  | { onClick: () => void; label: string; disabled?: boolean }

type Props = SceneLocation & {
  step?: number
  back: BackControl
  children: ReactNode
}

export default function AuthStage({ landmark, bearing, layout, step, back, children }: Props) {
  const stage = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = stage.current
    const viewport = window.visualViewport
    if (!element || !viewport) return

    const resize = () => {
      if (viewport.scale === 1) element.style.setProperty('--zn-auth-viewport', viewport.height + 'px')
      else element.style.removeProperty('--zn-auth-viewport')
    }

    resize()
    viewport.addEventListener('resize', resize)
    return () => viewport.removeEventListener('resize', resize)
  }, [])

  const backContent = <><ChevronLeft size={17} aria-hidden="true" />Back</>

  return (
    <div ref={stage} className="zn-auth zn-auth-stage">
      <SiteEnvironment landmark={landmark} bearing={bearing} layout={layout} step={step} />
      <header className="zn-auth-stage-bar">
        <div className="zn-auth-stage-brand">
          <Link href="/" aria-label="ZERØNOISE Home">
            <ZeroNoiseLogo priority className="zn-auth-logo" />
          </Link>
          {'href' in back ? (
            back.href === '/' ? (
              <>
                <Link href="/" aria-label={back.label} className="zn-auth-back zn-auth-secondary zn-auth-browser-back">{backContent}</Link>
                <Link href="/mobile" aria-label="Back to app welcome" className="zn-auth-back zn-auth-secondary zn-auth-installed-back">{backContent}</Link>
              </>
            ) : (
              <Link href={back.href} aria-label={back.label} className="zn-auth-back zn-auth-secondary">{backContent}</Link>
            )
          ) : (
            <button type="button" onClick={back.onClick} disabled={back.disabled} aria-label={back.label} className="zn-auth-back zn-auth-secondary">
              {backContent}
            </button>
          )}
        </div>
        <ThemeSwitch />
      </header>
      <main className="zn-auth-stage-body">{children}</main>
      <footer className="zn-auth-footer">© 2026 Zero Noise CEO OS. All rights reserved.</footer>
    </div>
  )
}
