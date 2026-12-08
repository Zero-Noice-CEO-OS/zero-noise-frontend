'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BarChart3, CalendarDays, HeartPulse, MessageCircle, Mic, NotebookPen, Users } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { BenchmarkPanel, CalendarPanel, MeetingPanel, TeamPanel, VoicePanel, WearablePanel, WhatsAppPanel } from '@/components/workspace-tools/Panels'

const tools = [
  { id: 'voice', label: 'Voice input', icon: Mic, Panel: VoicePanel },
  { id: 'calendar', label: 'Calendar sync', icon: CalendarDays, Panel: CalendarPanel },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, Panel: WhatsAppPanel },
  { id: 'teams', label: 'Teams', icon: Users, Panel: TeamPanel },
  { id: 'benchmarks', label: 'Benchmarking', icon: BarChart3, Panel: BenchmarkPanel },
  { id: 'wearables', label: 'Wearables', icon: HeartPulse, Panel: WearablePanel },
  { id: 'meetings', label: 'Meeting summaries', icon: NotebookPen, Panel: MeetingPanel },
] as const

export default function WorkspaceToolsPage() {
  const { user, isLoading } = useAuth()
  const [selected, setSelected] = useState<(typeof tools)[number]['id']>('voice')
  const tool = tools.find(({ id }) => id === selected) ?? tools[0]

  if (isLoading) return <p role="status">Loading workspace tools…</p>
  if (!user) return <Link href="/login" className="underline">Sign in to open workspace tools</Link>

  return (
    <div className="space-y-6 pb-12 text-[#12233b] dark:text-[#f4f9ff]">
      <header className="zn-app-card zn-page-masthead p-5 sm:p-7 space-y-2">
        <Link href="/settings" className="text-sm font-semibold text-[#2563d9] dark:text-[#36d7ff]">Back to Settings</Link>
        <h1 className="zn-app-heading text-3xl font-bold">Workspace tools</h1>
      </header>
      <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
        <nav aria-label="Workspace tools" className="zn-app-card flex gap-2 overflow-x-auto p-2 lg:flex-col">
          {tools.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" aria-pressed={selected === id} onClick={() => setSelected(id)}
              className={'flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-left text-sm font-semibold hover:bg-[#2563d9]/10 ' + (selected === id ? 'bg-[#2563d9]/12 text-[#2563d9] dark:text-[#36d7ff]' : '')}>
              <Icon size={16} aria-hidden="true" /> {label}
            </button>
          ))}
        </nav>
        <section className="zn-app-card min-w-0 space-y-5 p-5 sm:p-7" aria-label={tool.label}>
          <h2 className="zn-app-heading text-xl font-bold">{tool.label}</h2>
          <tool.Panel />
        </section>
      </div>
    </div>
  )
}
