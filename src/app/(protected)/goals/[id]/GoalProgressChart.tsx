import type { GoalTimelinePoint } from '@/services/goal-service'

export default function GoalProgressChart({ timeline }: { timeline: GoalTimelinePoint[] }) {
  const entries = timeline.filter((entry) => Number.isFinite(entry.progress))
  if (!entries.length) {
    return <p className="py-8 text-center text-sm text-[#47516D] dark:text-[#B9C4DE]">No progress history recorded yet.</p>
  }

  const points = entries.map((entry, index) => ({
    ...entry,
    x: entries.length === 1 ? 300 : 10 + 580 * index / (entries.length - 1),
    y: 170 - 160 * Math.min(100, Math.max(0, entry.progress)) / 100,
  }))

  return (
    <div>
      <svg
        viewBox="0 0 600 180"
        preserveAspectRatio="none"
        role="img"
        aria-label="Goal progress over time"
        className="h-52 w-full border-b border-l border-[#6C3BFF]/20 dark:border-white/15"
      >
        {points.length > 1 && (
          <polyline fill="none" stroke="#6C3BFF" strokeWidth="2" vectorEffect="non-scaling-stroke"
            points={points.map(({ x, y }) => `${x},${y}`).join(' ')} />
        )}
        {points.map(({ id, x, y, date, progress }, index) => (
          <circle key={id ?? index} cx={x} cy={y} r="4" fill="#00DDF1" stroke="#6C3BFF" strokeWidth="1.5"
            vectorEffect="non-scaling-stroke">
            <title>{date} · {progress}%</title>
          </circle>
        ))}
      </svg>
      <div className={`mt-2 flex text-xs text-[#47516D] dark:text-[#B9C4DE] ${points.length === 1 ? 'justify-center' : 'justify-between'}`}>
        <span>{points[0].date}</span>
        {points.length > 1 && <span>{points[points.length - 1].date}</span>}
      </div>
    </div>
  )
}
