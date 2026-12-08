const chartColors = [
  'var(--zn-highlight)', 'var(--zn-blue)', '#58accd', '#246c9e', '#39aa96', '#91bedf', '#4b81cc',
]

export default function WorkspaceCategoryBreakdown({ allocation }: { allocation: Record<string, number> }) {
  const categories = Object.entries(allocation)
    .filter(([, value]) => Number.isFinite(Number(value)) && Number(value) >= 0)
    .sort((left, right) => Number(right[1]) - Number(left[1]))
  const total = categories.reduce((sum, [, value]) => sum + Number(value), 0)
  let angle = 0
  const segments = categories.map(([label, value], index) => {
    const color = chartColors[index % chartColors.length]
    const start = angle
    angle += total > 0 ? Number(value) / total * 360 : 0
    return { label, value, color, arc: color + ' ' + start + 'deg ' + angle + 'deg' }
  })

  if (!segments.length) return <p className="text-sm text-textSecondary" role="status">No categories recorded yet.</p>

  return (
    <div className="zn-category-breakdown">
      <div className="zn-category-wheel" aria-hidden="true" style={{ backgroundImage: total > 0 ? 'conic-gradient(' + segments.map(({ arc }) => arc).join(',') + ')' : undefined }}>
        <div><strong>{categories.length}</strong><span>Categories</span></div>
      </div>
      <ul aria-label="Time allocation by activity category">
        {segments.map(({ label, value, color }) => <li key={label}>
          <span className="zn-category-dot" style={{ backgroundColor: color }} aria-hidden="true" />
          <span>{label}</span><strong>{Math.round(Number(value))}%</strong>
        </li>)}
      </ul>
    </div>
  )
}
