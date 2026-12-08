'use client'

import { Fragment, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight, Home } from 'lucide-react'
import HomeNavbar from './home/HomeNavbar'
import HomeFooter from './home/HomeFooter'
import SiteEnvironment from './public-site/SiteEnvironment'
import type { SceneLocation } from './public-site/site-scene'
import './home/home.css'
import './home/architectural-home.css'
import './public-site/site.css'

export interface BreadcrumbItem {
  label: string
  href?: string
}

interface PageShellProps {
  title: string
  description?: string
  breadcrumbs: BreadcrumbItem[]
  children: ReactNode
}

const locations: Record<string, [SceneLocation['landmark'], number]> = {
  documentation: ['library', .47],
  help: ['pavilion', 1.54],
  faq: ['library', 1.87],
  about: ['entrance', -.32],
  contact: ['pavilion', .22],
  blog: ['terrace', 2.64],
  'release-notes': ['terrace', 2.11],
  roadmap: ['terrace', 3.03],
  'features-requests': ['studio', 1.09],
  'bug-report': ['gallery', 3.68],
  status: ['gallery', 4.01],
  privacy: ['library', 4.62],
  terms: ['library', 4.98],
  security: ['shield', 5.48],
  features: ['studio', .90],
  pricing: ['gallery', 5.92],
}

export default function PageShell({ title, description, breadcrumbs, children }: PageShellProps) {
  const [, page, segment] = usePathname().split('/')
  const [landmark, bearing] = locations[page] ?? ['pavilion', 0]
  const variation = segment ? Array.from(segment).reduce((sum, character) => sum + character.charCodeAt(0), 0) % 11 * .055 : 0
  const reading = page === 'privacy' || page === 'terms' || (page === 'blog' && Boolean(segment))

  return (
    <div className="zn-home zn-site" data-page={page} data-reading={reading || undefined}>
      <HomeNavbar publicPage />
      <main id="main-content" className="zn-site-main">
        <div className="zn-site-hero">
          <SiteEnvironment landmark={landmark} bearing={bearing + variation} layout="public" />
          <header className="zn-site-hero-copy">
            <nav className="zn-site-breadcrumbs" aria-label="Breadcrumb">
              <Link href="/"><Home size={14} aria-hidden="true" /> Home</Link>
              {breadcrumbs.map((item, index) => {
                const href = item.label.toLowerCase() === 'resources' ? '/documentation' : item.href
                return (
                  <Fragment key={item.label}>
                    <ChevronRight size={12} aria-hidden="true" />
                    {href ? <Link href={href}>{item.label}</Link> :
                      <span aria-current={index === breadcrumbs.length - 1 ? 'page' : undefined}>{item.label}</span>}
                  </Fragment>
                )
              })}
            </nav>
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </header>
        </div>
        <div className="zn-site-content">{children}</div>
      </main>
      <HomeFooter />
    </div>
  )
}
