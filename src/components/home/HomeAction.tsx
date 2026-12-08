'use client'

import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'

type Appearance = {
  variant?: 'primary' | 'secondary' | 'quiet'
  size?: 'compact' | 'regular'
  loading?: boolean
  icon?: ReactNode
}

function ActionContent({ loading, icon, children }: { loading?: boolean; icon?: ReactNode; children: ReactNode }) {
  return (
    <>
      <span>{children}</span>
      {(icon || loading) && <span className="zn-action-icon" aria-hidden="true">{loading ? <i /> : icon}</span>}
    </>
  )
}

function actionClass(variant: Appearance['variant'], size: Appearance['size'], className: string) {
  return `zn-action zn-action--${variant ?? 'primary'} zn-action--${size ?? 'regular'} ${className}`
}

export function ActionLink({ variant, size, loading, icon, children, className = '', ...link }:
  Appearance & ComponentProps<typeof Link>) {
  const classes = actionClass(variant, size, className)
  if (loading) {
    return <span className={classes} role="link" aria-disabled="true" aria-busy="true"><ActionContent loading icon={icon}>{children}</ActionContent></span>
  }
  return <Link className={classes} {...link}><ActionContent icon={icon}>{children}</ActionContent></Link>
}

export function ActionButton({ variant, size, loading, icon, children, className = '', disabled, ...button }:
  Appearance & ComponentProps<'button'>) {
  return (
    <button type="button" className={actionClass(variant, size, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...button}>
      <ActionContent loading={loading} icon={icon}>{children}</ActionContent>
    </button>
  )
}
