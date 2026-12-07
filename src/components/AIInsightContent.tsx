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
        <p className="text-xs text-[#47516D] dark:text-[#B9C4DE]">Analysing your latest data…</p>
        <div className="h-3 rounded bg-[#6C3BFF]/10 dark:bg-white/10 animate-pulse w-11/12" />
        <div className="h-3 rounded bg-[#6C3BFF]/10 dark:bg-white/10 animate-pulse w-9/12" />
      </div>
    )
  }

  if (error || !insight?.summary) {
    return (
      <p className={`${text} text-[#47516D] dark:text-[#B9C4DE] italic`}>
        {emptyText || 'Insight could not load right now. Refresh the page to try again.'}
      </p>
    )
  }

  const steps = insight.priorityActions?.length ? insight.priorityActions : insight.recommendations ?? []

  return (
    <div className="space-y-3">
      <p className={`${text} leading-relaxed text-[#111735] dark:text-[#F8FAFF]`}>{insight.summary}</p>
      {steps.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C3BFF] dark:text-[#00DDF1]">Next steps</p>
          <ul className={`${compact ? 'text-xs' : 'text-xs sm:text-sm'} space-y-1 text-[#47516D] dark:text-[#B9C4DE] list-disc pl-4`}>
            {steps.slice(0, 3).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
      )}
      {insight.metadata?.fallbackUsed && (
        <p className="text-[11px] text-[#47516D]/80 dark:text-[#B9C4DE]/70">
          Built from your logged data while the AI Coach is busy.
        </p>
      )}
    </div>
  )
}
