import { useId } from 'react'

interface ScorePoint {
  date: string
  score: number
}

export default function WorkspaceScoreChart({ history }: { history: ScorePoint[] }) {
  const gradient = useId()
  const points = [...history].sort((left, right) => left.date.localeCompare(right.date)).slice(-7)

  if (!points.length) return <p className="text-sm text-textSecondary" role="status">No CEO scores to display yet.</p>

  const coordinates = points.map(({ score }, index) => ({
    x: points.length === 1 ? 235 : 38 + 397 * index / (points.length - 1),
    y: 152 - Math.max(0, Math.min(100, score)) * 1.27,
  }))
  const line = coordinates.map(({ x, y }) => x + ',' + y).join(' ')
  const last = points[points.length - 1]
  const labels = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })
  const formatDate = (value: string) => labels.format(new Date(value.slice(0, 10) + 'T00:00:00Z'))

  return (
    <figure className="zn-score-chart">
      <figcaption className="zn-score-caption">
        <span>CEO Score</span><strong>{last.score} / 100</strong>
      </figcaption>
      <svg viewBox="0 0 458 178" role="img" aria-label="Recent CEO scores, from zero to one hundred">
        <defs>
          <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox">
            <stop stopColor="var(--zn-highlight)" stopOpacity=".32" />
            <stop offset="1" stopColor="var(--zn-highlight)" stopOpacity=".02" />
          </linearGradient>
        </defs>
        {[100, 75, 50, 25, 0].map((tick) => {
          const y = 152 - tick * 1.27
          return <g key={tick}>
            <line x1="36" x2="436" y1={y} y2={y} stroke="var(--zn-border)" />
            <text x="27" y={y + 4} textAnchor="end" fill="var(--zn-text-muted)" fontSize="12">{tick}</text>
          </g>
        })}
        {coordinates.length > 1 && <>
          <polygon points={coordinates[0].x + ',152 ' + line + ' ' + coordinates[coordinates.length - 1].x + ',152'} fill={'url(#' + gradient + ')'} />
          <polyline points={line} fill="none" stroke="var(--zn-link)" strokeWidth="2.6" strokeLinejoin="round" />
        </>}
        {coordinates.map(({ x, y }, index) => (
          <circle key={points[index].date} cx={x} cy={y} r={index === points.length - 1 ? 4.5 : 3} fill="var(--zn-highlight)" stroke="var(--zn-card)" strokeWidth="1.5">
            <title>{formatDate(points[index].date)} · {points[index].score} / 100</title>
          </circle>
        ))}
      </svg>
      <ul className="zn-score-labels" aria-label="Recorded CEO scores">
        {points.map(({ date, score }, index) => (
          <li className={index > 0 && index < points.length - 1 ? 'zn-score-mid' : undefined} key={date}>
            <time dateTime={date.slice(0, 10)}>{formatDate(date)}</time><span className="sr-only">, {score} / 100</span>
          </li>
        ))}
      </ul>
    </figure>
  )
}
