'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import './workspace-dialog.css'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  preventOverlayClose?: boolean
  size?: 'compact' | 'standard' | 'wide'
  tone?: 'danger'
  drawer?: 'start' | 'end'
  fullscreen?: boolean
  closeText?: string
}

const sizes = { compact: 'max-w-sm', standard: 'max-w-xl', wide: 'max-w-3xl' }

export default function Modal({ open, onClose, title, children, footer, preventOverlayClose, size = 'standard', tone, drawer, fullscreen, closeText }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    const element = dialog.current
    element?.showModal()
    return () => { element?.close() }
  }, [open])

  if (!open) return null
  return (
    <dialog ref={dialog} aria-labelledby={titleId} data-drawer={drawer} data-fullscreen={fullscreen || undefined}
      className={'zn-workspace-dialog m-auto overflow-hidden rounded-modal border border-border bg-surface p-0 text-textPrimary shadow-modal ' + sizes[size]}
      onCancel={(event) => { event.preventDefault(); if (!preventOverlayClose) onClose() }}
      onClick={(event) => { if (!preventOverlayClose && event.target === event.currentTarget) onClose() }}>
      <div className="workspace-dialog-frame flex min-h-0 flex-1 flex-col">
        <header className="zn-dialog-heading flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-5 py-3">
          <h2 id={titleId} className="zn-dialog-title flex items-center gap-2 text-lg font-bold">
            {tone === 'danger' && <AlertTriangle className="zn-dialog-danger" size={20} aria-hidden="true" />}
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label={closeText || 'Close dialog'}
            className={closeText ? 'zn-app-btn-secondary min-h-10 px-3 text-sm' : 'zn-workspace-icon shrink-0 rounded-full p-2 hover:bg-background'}>
            {closeText || <X size={18} />}
          </button>
        </header>
        <div className="zn-dialog-body min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 text-sm text-textSecondary">{children}</div>
        {footer && <footer className="shrink-0 border-t border-border bg-surface px-5 py-3">{footer}</footer>}
      </div>
    </dialog>
  )
}
