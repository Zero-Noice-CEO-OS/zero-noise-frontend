'use client'

import type { AIInsight } from '@/services/ai-service'

interface Props {
  insight?: AIInsight
  loading?: boolean
  error?: boolean
  /** Smaller text for sidebars. */
  compact?: boolean
  emptyText?: string
}

/** Renders an AI insight (summary + next steps) the same way on every card. */
export default function AIInsightContent({ insight, loading, error, compact, emptyText }: Props) {
  const text = compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'

  if (loading) {
    return (
      <div className="space-y-2" aria-live="polite" aria-busy="true">
        <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">Analysing your latest data…</p>
        <div className="h-3 rounded bg-[#2563d9]/10 dark:bg-white/10 animate-pulse w-11/12" />
        <div className="h-3 rounded bg-[#2563d9]/10 dark:bg-white/10 animate-pulse w-9/12" />
      </div>
    )
  }

  if (error || !insight?.summary) {
    return (
      <p className={`${text} text-[#425b76] dark:text-[#b5c9e2] italic`}>
        {emptyText || 'Insight could not load right now. Refresh the page to try again.'}
      </p>
    )
  }

  const steps = insight.priorityActions?.length ? insight.priorityActions : insight.recommendations ?? []

  return (
    <div className="space-y-3">
      <p className={`${text} leading-relaxed text-[#12233b] dark:text-[#f4f9ff]`}>{insight.summary}</p>
      {steps.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563d9] dark:text-[#36d7ff]">Next steps</p>
          <ul className={`${compact ? 'text-xs' : 'text-xs sm:text-sm'} space-y-1 text-[#425b76] dark:text-[#b5c9e2] list-disc pl-4`}>
            {steps.slice(0, 3).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
      )}
      {insight.metadata?.fallbackUsed && (
        <p className="text-[11px] text-[#425b76]/80 dark:text-[#b5c9e2]/70">
          Built from your logged data while the AI Coach is busy.
        </p>
      )}
    </div>
  )
}
