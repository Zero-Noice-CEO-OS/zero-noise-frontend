export function matchesDestination(query: string, destination: { label: string; keywords: string }) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const target = `${destination.label} ${destination.keywords}`.toLowerCase()
  return terms.every(term => target.includes(term))
}
