'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function NotFound() {
  const router = useRouter()

  useEffect(() => {
    if (typeof window === 'undefined') return
    const path = window.location.pathname
    const basePrefix = path.startsWith('/zero-noise-frontend') ? '/zero-noise-frontend' : ''
    const relPath = basePrefix ? path.slice(basePrefix.length) : path

    const goalEditMatch = relPath.match(/^\/goals\/([^/]+)\/edit\/?$/)
    if (goalEditMatch && goalEditMatch[1] !== 'demo' && goalEditMatch[1] !== 'edit') {
      router.replace(`/goals/edit/?id=${encodeURIComponent(goalEditMatch[1])}`)
      return
    }

    const goalDetailMatch = relPath.match(/^\/goals\/([^/]+)\/?$/)
    if (goalDetailMatch && goalDetailMatch[1] !== 'demo' && goalDetailMatch[1] !== 'detail' && goalDetailMatch[1] !== 'edit') {
      router.replace(`/goals/detail/?id=${encodeURIComponent(goalDetailMatch[1])}`)
      return
    }

    const skillDetailMatch = relPath.match(/^\/skills\/([^/]+)\/?$/)
    if (skillDetailMatch && skillDetailMatch[1] !== 'demo' && skillDetailMatch[1] !== 'detail') {
      router.replace(`/skills/detail/?id=${encodeURIComponent(skillDetailMatch[1])}`)
      return
    }
  }, [router])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#050816] text-white px-6 text-center space-y-4">
      <h1 className="text-4xl font-extrabold tracking-tight">404 — Page Not Found</h1>
      <p className="text-sm text-[#A6B0CF]">The requested page could not be found in your workspace.</p>
      <Link
        href="/dashboard"
        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4F7CFF] to-[#7B5CFF] text-white text-xs font-bold shadow-md hover:opacity-90 transition-all"
      >
        Return to Dashboard
      </Link>
    </div>
  )
}
