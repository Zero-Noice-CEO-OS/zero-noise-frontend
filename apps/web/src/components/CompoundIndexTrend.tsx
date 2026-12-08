import type { CompoundIndexResult } from '@/services/skill-service'

const signed = new Intl.NumberFormat('en', { signDisplay: 'exceptZero', maximumFractionDigits: 2 })
const comparisonLabels = {
  previous: 'Prior 7 days',
  baseline: 'Skill baseline',
  mixed: 'Prior 7 days + baselines',
}

export function compoundComparisonLabel(index: CompoundIndexResult | undefined) {
  return comparisonLabels[index?.comparisonSource ?? 'previous']
}

export function compoundPercent(index: CompoundIndexResult | undefined) {
  if (index?.percentageDelta == null) return '—'
  return `${signed.format(index.percentageDelta)}%`
}

export function CompoundIndexChange({ index }: { index: CompoundIndexResult }) {
  if (!index.hasCurrentEntries) return <span>Log a skill entry to see your 7-day change.</span>
  const pointChange = `${signed.format(index.delta)} pts`
  return (
    <span>
      {pointChange} vs. {compoundComparisonLabel(index).toLowerCase()}
      {index.percentageDelta === null && ' · Percentage unavailable from zero'}
    </span>
  )
}

export function CompoundIndexTrend({ data }: { data: CompoundIndexResult['dailyBreakdown'] }) {
  const points = data.map(({ score }, index) => score === null ? null : {
    x: 3 + index * (94 / (data.length - 1 || 1)),
    y: 27 - (score / 10) * 24,
  })
  const path = points.map((point, index) => point
    ? `${points[index - 1] ? 'L' : 'M'} ${point.x},${point.y}`
    : ''
  ).join(' ')

  return (
    <svg viewBox="0 0 100 30" className="h-full w-full text-[#2563d9] dark:text-[#36d7ff]" role="img" aria-label="Daily priority skill scores over the last seven days">
      <path d={path} className="stroke-current" fill="none" strokeWidth="1.5" strokeLinecap="round" />
      {points.map((point, index) => point && (
        <circle key={data[index].date} cx={point.x} cy={point.y} r="1.5" className="fill-current">
          <title>{data[index].date} · {data[index].score}/10</title>
        </circle>
      ))}
    </svg>
  )
}
