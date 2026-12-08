'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import wordmark from '../../../public/images/zero-noise-home-wordmark.png'
import type { Chapter } from './scene-structures'

export { wordmark }

export function SceneSlot({ name, className = '' }: { name: Chapter; className?: string }) {
  return (
    <div className={`zn-scene-slot ${className}`} data-zn-scene={name} aria-hidden="true">
      <div className="zn-scene-fallback">
        {(name === 'hero' || name === 'final') && <Image src={wordmark} alt="" />}
      </div>
    </div>
  )
}

export default function HomeEnvironment() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const target = canvas.current
    const root = target?.closest<HTMLElement>('.zn-home')
    if (!target || !root) return

    const precisePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let highlighted: HTMLElement | null = null
    function resetHighlight() {
      if (!highlighted) return
      for (const property of ['--zn-x', '--zn-y', '--zn-dx', '--zn-dy']) highlighted.style.removeProperty(property)
      highlighted = null
    }
    function trackButton(event: PointerEvent) {
      if (!precisePointer.matches || !(event.target instanceof Element)) return
      const button = event.target.closest<HTMLElement>('a.zn-action, button.zn-action:not(:disabled)')
      if (button !== highlighted) resetHighlight()
      if (!button) return
      highlighted = button
      const bounds = button.getBoundingClientRect()
      const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width))
      const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height))
      button.style.setProperty('--zn-x', `${x * 100}%`)
      button.style.setProperty('--zn-y', `${y * 100}%`)
      button.style.setProperty('--zn-dx', `${(x - 0.5) * 7}px`)
      button.style.setProperty('--zn-dy', `${(y - 0.5) * 6}px`)
    }
    root.addEventListener('pointermove', trackButton, { passive: true })
    root.addEventListener('pointerleave', resetHighlight)
    precisePointer.addEventListener('change', resetHighlight)

    let disposed = false
    let destroy: (() => void) | undefined
    const frame = requestAnimationFrame(() => {
      void import('./home-scene').then(({ startHomeScene }) => {
        if (!disposed) destroy = startHomeScene(target, root)
      }).catch(() => {
        root.removeAttribute('data-zn-webgl')
      })
    })
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      destroy?.()
      root.removeEventListener('pointermove', trackButton)
      root.removeEventListener('pointerleave', resetHighlight)
      precisePointer.removeEventListener('change', resetHighlight)
      resetHighlight()
    }
  }, [])

  return <canvas ref={canvas} className="zn-environment" aria-hidden="true" />
}
