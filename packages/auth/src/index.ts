export function singleFlight<T>(work: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | undefined
  return () => {
    pending ??= Promise.resolve().then(work).finally(() => { pending = undefined })
    return pending
  }
}

export function requiresOnboarding(user: { onboardingCompletedAt: string | null }) {
  return !user.onboardingCompletedAt
}
