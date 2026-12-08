export const activityPeriods = ['All', 'Today', 'This Week', 'This Month'] as const
export const activitySorts = ['Newest', 'Oldest', 'Highest Value', 'Longest Duration'] as const

export function activityRange(period: string, now = new Date()) {
  if (period === 'All') return { from: undefined, to: undefined }
  const start = new Date(now)
  if (period === 'This Week') start.setDate(start.getDate() - start.getDay())
  if (period === 'This Month') start.setDate(1)
  start.setHours(0, 0, 0, 0)
  return { from: start.toISOString(), to: now.toISOString() }
}

export function activitySort(value: string) {
  if (value === 'Highest Value') return { sortBy: 'valueScore', order: 'desc' as const }
  if (value === 'Longest Duration') return { sortBy: 'durationMinutes', order: 'desc' as const }
  return { sortBy: 'startedAt', order: value === 'Oldest' ? 'asc' as const : 'desc' as const }
}

