'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from '@/context/ThemeContext'
import type { SceneLocation, startSiteScene } from './site-scene'

export default function SiteEnvironment({ landmark, bearing, layout, step = 0 }: SceneLocation & { step?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof startSiteScene>>()
  const { theme } = useTheme()
  const settings = useRef({ dark: theme === 'dark', step })

  useEffect(() => {
    settings.current = { dark: theme === 'dark', step }
    scene.current?.update(settings.current.dark, step)
  }, [theme, step])

  useEffect(() => {
    const target = canvas.current
    if (!target) return
    let cancelled = false
    const frame = requestAnimationFrame(() => {
      void import('./site-scene').then(({ startSiteScene }) => {
        if (cancelled) return
        scene.current = startSiteScene(target, { landmark, bearing, layout })
        scene.current?.update(settings.current.dark, settings.current.step)
      }).catch(() => { delete target.dataset.ready })
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      scene.current?.dispose()
      scene.current = undefined
    }
  }, [bearing, landmark, layout])

  return <canvas ref={canvas} className="zn-site-environment" aria-hidden="true" />
}
