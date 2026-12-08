'use client'

import PageShell from '@/components/PageShell'
import HomePricing from '@/components/home/HomePricing'

export default function PricingPage() {
  const breadcrumbs = [
    { label: 'Platform', href: '/features' },
    { label: 'Pricing' },
  ]

  return (
    <PageShell
      title="Pricing"
      description="Transparent plans for solo founders, growing executives, and high-performing teams."
      breadcrumbs={breadcrumbs}
    >
      <HomePricing />
    </PageShell>
  )
}
