'use client'

import '@/components/home/home.css'
import '@/components/home/architectural-home.css'
import '@/components/home/spatial-journey.css'
import { MotionConfig } from 'framer-motion'
import HomeEnvironment from '@/components/home/HomeEnvironment'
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
    <MotionConfig reducedMotion="user">
      <div className="zn-home min-h-screen flex flex-col relative">
        <HomeEnvironment />
        <HomeNavbar />
        <main className="flex-1">
          <HomeHero />
          <HomeHighlights />
          <HomeCapabilities />
          <HomeExecutionLoop />
          <HomeHowItWorks />
          <HomeUseCases />
          <HomeProductPreview />
          <HomePricing />
          <HomeFaq />
          <HomeFinalCta />
        </main>
        <HomeFooter />
      </div>
    </MotionConfig>
  )
}
