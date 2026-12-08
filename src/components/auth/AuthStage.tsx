import type { ReactNode } from 'react'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import ZeroNoiseLogo from '@/components/ZeroNoiseLogo'
import SiteEnvironment from '@/components/public-site/SiteEnvironment'
import ThemeSwitch from '@/components/public-site/ThemeSwitch'
import type { SceneLocation } from '@/components/public-site/site-scene'
import './auth.css'

type Props = SceneLocation & {
  step?: number
  back?: { href: string; label: string }
  children: ReactNode
}

export default function AuthStage({ landmark, bearing, layout, step, back, children }: Props) {
  return (
    <main className="zn-auth zn-auth-stage" data-layout={layout}>
      <SiteEnvironment landmark={landmark} bearing={bearing} layout={layout} step={step} />
      <div className="zn-auth-stage-bar">
        <div className="flex items-center gap-4">
          <Link href="/" aria-label="ZERØNOISE Home"><ZeroNoiseLogo priority className="w-36 sm:w-44 h-auto" /></Link>
          {back && <Link href={back.href} className="zn-auth-secondary inline-flex items-center gap-1 px-3 text-sm"><ChevronLeft size={16} />{back.label}</Link>}
        </div>
        <ThemeSwitch />
      </div>
      <div className="zn-auth-stage-body">{children}</div>
    </main>
  )
}
