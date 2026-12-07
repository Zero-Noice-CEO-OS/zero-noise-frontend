import type { WearableInput } from './v2-service'

const asleep = new Set([
  'HKCategoryValueSleepAnalysisAsleep',
  'HKCategoryValueSleepAnalysisAsleepUnspecified',
  'HKCategoryValueSleepAnalysisAsleepCore',
  'HKCategoryValueSleepAnalysisAsleepDeep',
  'HKCategoryValueSleepAnalysisAsleepREM',
])

function appleTimestamp(text: string) {
  return Date.parse(text.replace(' ', 'T').replace(/ ([+-]\d{2})(\d{2})$/, '$1:$2'))
}

export function readAppleHealthSleep(xml: string): WearableInput[] {
  const days = new Map<string, Array<[number, number]>>()
  // Read sleep records only. Avoid parsing or transmitting any other health data.
  const records = Array.from(xml.matchAll(/<Record\b[^>]*\btype="HKCategoryTypeIdentifierSleepAnalysis"[^>]*>/g))
  for (const [record] of records) {
    const attributes = Object.fromEntries(Array.from(record.matchAll(/(\w+)="([^"]*)"/g), (match) => [match[1], match[2]]))
    if (!asleep.has(attributes.value)) continue
    const date = attributes.endDate?.slice(0, 10)
    if (!date || !attributes.startDate) continue
    const start = appleTimestamp(attributes.startDate)
    const end = appleTimestamp(attributes.endDate)
    if (!(end > start) || end - start > 86400000) continue
    const intervals = days.get(date) ?? []
    intervals.push([start, end])
    days.set(date, intervals)
  }
  return Array.from(days.entries()).sort(([a], [b]) => b.localeCompare(a)).slice(0, 30).flatMap(([date, intervals]) => {
    let end = 0
    let elapsed = 0
    for (const [start, stop] of intervals.sort(([a], [b]) => a - b)) {
      elapsed += Math.max(0, stop - Math.max(start, end))
      end = Math.max(end, stop)
    }
    const sleepMinutes = Math.min(1440, Math.round(elapsed / 60000))
    return sleepMinutes ? [{ date, sleepMinutes }] : []
  })
}
