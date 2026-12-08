import type { ReactNode } from 'react'
import { AlertCircle, Inbox, LoaderCircle } from 'lucide-react'

export default function WorkspaceState({ kind, children, action }: {
  kind: 'loading' | 'empty' | 'error'
  children: ReactNode
  action?: ReactNode
}) {
  const Icon = kind === 'loading' ? LoaderCircle : kind === 'error' ? AlertCircle : Inbox
  return (
    <div className="zn-app-card zn-workspace-state" data-kind={kind}>
      <span className="zn-workspace-state-icon"><Icon size={23} aria-hidden="true" /></span>
      <div role={kind === 'error' ? 'alert' : 'status'}>{children}</div>
      {action}
    </div>
  )
}
