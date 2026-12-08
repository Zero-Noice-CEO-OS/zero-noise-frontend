import { useState } from 'react'
import { useRouter } from 'expo-router'
import { matchesDestination } from '@zero-noise/core'
import { Action, Card, Copy, Field, Screen } from '@/ui'

const destinations = [
  { href: '/home', label: 'Dashboard', keywords: 'home scores today' },
  { href: '/activities', label: 'Activities', keywords: 'log history output' },
  { href: '/skills', label: 'Skills', keywords: 'matrix capabilities practice' },
  { href: '/deep-work', label: 'Deep Work', keywords: 'focus timer sessions' },
  { href: '/goals', label: 'Goals', keywords: 'targets tracker milestones' },
  { href: '/reviews', label: 'Reviews', keywords: 'reflection journal audit export' },
  { href: '/coach', label: 'AI Coach', keywords: 'chat guidance' },
  { href: '/subscription', label: 'Subscription', keywords: 'billing invoices plans' },
  { href: '/settings', label: 'Settings', keywords: 'profile notifications security theme' },
  { href: '/workspace-tools', label: 'Workspace Tools', keywords: 'calendar integrations simulator' },
  { href: '/enterprise-analytics', label: 'Enterprise Analytics', keywords: 'organization team coaching' },
] as const

export default function Search() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const matches = destinations.filter(item => matchesDestination(query, item))
  return <Screen title="Search workspace">
    <Field label="Search pages and tools" value={query} onChangeText={setQuery} />
    <Card>{matches.map(item => <Action key={item.href} label={item.label} secondary onPress={() => router.replace(item.href)} />)}
      {!matches.length && <Copy muted>No destinations match your search.</Copy>}
    </Card>
  </Screen>
}
