import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'

export function journeyStyle(count: number): CSSProperties {
  return { '--zn-journey-count': count } as CSSProperties
}

type Card = { label: string; selector?: string; headingHref?: string; icon: ReactNode; content: ReactNode }

export function SpatialDeck({ cards, name }: { cards: Card[]; name: string }) {
  return (
    <div className="zn-spatial-deck">
      <div className="zn-journey-reading" data-zn-reading>
        {cards.map((card, index) => (
          <article className="zn-world-card" data-zn-card={index} key={card.label}>
            <header className="zn-world-card-heading">
              <span className="zn-world-card-icon" aria-hidden="true">{card.icon}</span>
              <h3>{card.headingHref ? <Link href={card.headingHref}>{card.label}</Link> : card.label}</h3>
            </header>
            <div className="zn-world-card-copy">{card.content}</div>
          </article>
        ))}
      </div>
      <nav className="zn-journey-controls" aria-label={name}>
        <span className="zn-journey-counter" aria-hidden="true"><b data-zn-count>01</b> <span>/ {String(cards.length).padStart(2, '0')}</span></span>
        <div className="zn-journey-segments">
          {cards.map((card, index) => (
            <button key={card.label} type="button" data-zn-jump={index} title={card.selector ?? card.label} aria-label={card.selector ?? card.label} />
          ))}
        </div>
        <div className="zn-journey-arrows">
          <button type="button" data-zn-jump="previous" aria-label="Previous card"><ChevronLeft size={21} /></button>
          <button type="button" data-zn-jump="next" aria-label="Next card"><ChevronRight size={21} /></button>
        </div>
        <span className="sr-only" data-zn-announcement aria-live="polite" />
      </nav>
    </div>
  )
}
