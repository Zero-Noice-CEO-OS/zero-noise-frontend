'use client'

import '@/components/home/home.css'
import HomeNavbar from '@/components/home/HomeNavbar'
import HomeHero from '@/components/home/HomeHero'
import HomeHighlights from '@/components/home/HomeHighlights'
import HomeCapabilities from '@/components/home/HomeCapabilities'
import HomeExecutionLoop from '@/components/home/HomeExecutionLoop'
import HomeHowItWorks from '@/components/home/HomeHowItWorks'
import HomeUseCases from '@/components/home/HomeUseCases'
import HomeProductPreview from '@/components/home/HomeProductPreview'
import HomePricing from '@/components/home/HomePricing'
import HomeFaq from '@/components/home/HomeFaq'
import HomeFinalCta from '@/components/home/HomeFinalCta'
import HomeFooter from '@/components/home/HomeFooter'

export default function Landing() {
  return (
    <div
      className="zn-home zn-body min-h-screen flex flex-col relative overflow-x-hidden transition-colors duration-300"
    >
      {/* Subtle Ambient Grid Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 zn-grid-bg opacity-65 -z-10"
      />

      {/* 1. Responsive Translucent Navigation */}
      <HomeNavbar />

      {/* Main Content */}
      <main className="flex-1">
        {/* 2. Animated Hero Section */}
        <HomeHero />

        {/* 3. Performance Highlights Strip */}
        <HomeHighlights />

        {/* 4. Core Capabilities */}
        <HomeCapabilities />

        {/* 5. Continuous Review & Execution Loops */}
        <HomeExecutionLoop />

        {/* 6. How It Works — 8-Step Founder Workflow */}
        <HomeHowItWorks />

        {/* 7. Founder Benefits & Use Cases */}
        <HomeUseCases />

        {/* 8. Product Experience Preview */}
        <HomeProductPreview />

        {/* 9. Pricing — All 5 Real Plans */}
        <HomePricing />

        {/* 10. Frequently Asked Questions */}
        <HomeFaq />

        {/* 11. Final Conversion CTA */}
        <HomeFinalCta />
      </main>

      {/* 12. Redesigned Footer */}
      <HomeFooter />
    </div>
  )
}
