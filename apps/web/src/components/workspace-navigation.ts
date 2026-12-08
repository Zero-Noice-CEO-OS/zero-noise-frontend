import { Activity, BarChart3, Brain, ClipboardCheck, CreditCard, LayoutDashboard, Settings, Sparkles, Target, Timer, Wrench } from 'lucide-react'

export const workspaceRoutes = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, dock: true, keywords: 'home scores today' },
  { href: '/activities', label: 'Activities', icon: Activity, dock: true, keywords: 'log history output' },
  { href: '/skills', label: 'Skills', icon: Brain, dock: true, keywords: 'matrix capabilities practice' },
  { href: '/deep-work', label: 'Deep Work', icon: Timer, dock: false, keywords: 'focus timer sessions' },
  { href: '/goals', label: 'Goals', icon: Target, dock: true, keywords: 'targets tracker milestones' },
  { href: '/reviews', label: 'Reviews', icon: ClipboardCheck, dock: false, keywords: 'reflection journal audit export' },
  { href: '/coach', label: 'Coach', icon: Sparkles, dock: false, keywords: 'AI chat guidance' },
  { href: '/subscription', label: 'Subscription', icon: CreditCard, dock: false, keywords: 'billing invoices plans' },
  { href: '/settings', label: 'Settings', icon: Settings, dock: false, keywords: 'profile notifications security theme' },
]

export const workspaceTools = [
  { href: '/workspace-tools', label: 'Workspace Tools', icon: Wrench, keywords: 'calendar integrations simulator' },
  { href: '/enterprise-analytics', label: 'Enterprise Analytics', icon: BarChart3, keywords: 'organization team coaching' },
]

export const mobileDockRoutes = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/activities', label: 'Activities', icon: Activity },
  { href: '/goals', label: 'Goals', icon: Target },
  { href: '/coach', label: 'AI Coach', icon: Sparkles },
]

export const drawerMedia = '(max-width: 959px), (display-mode: standalone)'

export function isWorkspaceRoute(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + '/')
}

export function isWorkspaceSection(pathname: string, href: string) {
  return isWorkspaceRoute(pathname, href) ||
    (href === '/settings' && isWorkspaceRoute(pathname, '/workspace-tools')) ||
    (href === '/subscription' && isWorkspaceRoute(pathname, '/enterprise-analytics'))
}
