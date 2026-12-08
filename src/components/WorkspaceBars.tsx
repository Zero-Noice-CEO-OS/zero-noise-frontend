type Bar = { key: string; label: string; detail?: string; value: number; future?: boolean; description: string }

export default function WorkspaceBars({ label, bars }: { label: string; bars: Bar[] }) {
  const max = Math.max(60, ...bars.map(({ value }) => value))
  return (
    <ul aria-label={label} className="zn-chart-bars">
      {bars.map((bar) => (
        <li key={bar.key} className="zn-chart-bar" tabIndex={0} aria-label={`${bar.detail || bar.label}: ${bar.description}`}>
          <span className="zn-chart-tooltip" aria-hidden="true">{bar.description}</span>
          <span className="zn-chart-height" aria-hidden="true">
            {bar.future
              ? <span className="zn-chart-future">Future</span>
              : <span className="zn-chart-fill" style={{ height: `${bar.value / max * 100}%` }} />}
          </span>
          <span aria-hidden="true" className="zn-chart-day">{bar.label}</span>
          {bar.detail && <span aria-hidden="true" className="zn-chart-date">{bar.detail}</span>}
        </li>
      ))}
    </ul>
  )
}
