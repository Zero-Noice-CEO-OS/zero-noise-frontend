import Link from 'next/link'
import ZeroNoiseLogo from '@/components/ZeroNoiseLogo'
import { Brain, ShieldCheck, Timer } from 'lucide-react'

interface AuthVisualPanelProps {
  headline: string
  highlightedWord: string
  description: string
  badgeLabel?: string
  cardTitle?: string
  cardBody?: string
}

export default function AuthVisualPanel({ headline, highlightedWord, description, badgeLabel, cardTitle, cardBody }: AuthVisualPanelProps) {
  return (
    <aside className="zn-auth-visual">
      <Link href="/" aria-label="ZERØNOISE Home" className="self-start">
        <ZeroNoiseLogo priority className="w-44 xl:w-52 h-auto select-none" />
      </Link>
      <div className="zn-auth-story">
        <h2 className="zn-auth-heading">
          {headline}{' '}<span className="zn-auth-gradient-text">{highlightedWord}</span>
        </h2>
        {description && <p>{description}</p>}
        {cardTitle && (
          <div className="zn-auth-brief">
            <div className="flex items-center justify-between gap-3">
              <strong className="flex items-center gap-2"><Brain size={15} aria-hidden="true" /> {cardTitle}</strong>
              <span>{badgeLabel}</span>
            </div>
            <p>{cardBody}</p>
            <ul className="flex flex-wrap gap-3">
              <li><Timer size={14} aria-hidden="true" /> Deep Work</li>
              <li><ShieldCheck size={14} aria-hidden="true" /> Encrypted</li>
              <li>CEO OS</li>
            </ul>
          </div>
        )}
      </div>
      <p className="text-xs">© 2026 Zero Noise CEO OS. All rights reserved.</p>
    </aside>
  )
}
