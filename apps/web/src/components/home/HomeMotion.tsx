'use client'

import { ReactNode, useEffect, useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

interface RevealProps {
  children: ReactNode
  className?: string
  'data-zn-surface'?: string
}

export function RevealSection({ children, className = '', 'data-zn-surface': surface }: RevealProps) {
  return <div className={className} data-zn-surface={surface}>{children}</div>
}

interface AnimatedNumberProps {
  target: number
  decimals?: number
  prefix?: string
  suffix?: string
}

export function AnimatedNumber({ target, decimals = 0, prefix = '', suffix = '' }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.5 })
  const prefersReduced = useReducedMotion()
  const formatted = decimals > 0 ? target.toFixed(decimals) : Math.round(target).toString()

  useEffect(() => {
    const element = ref.current
    if (!element || !isInView || prefersReduced) return

    let frame = 0
    const duration = 900
    const start = performance.now()

    const tick = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const value = target * eased
      const reading = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString()
      element.textContent = prefix + reading + suffix
      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [isInView, target, prefersReduced, decimals, prefix, suffix])

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}
