'use client'

import PageShell from '@/components/PageShell'
import { Activity, AlertCircle, CheckCircle } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { publicApiClient } from '@/services/api-client'

const services = [
  { name: 'API Server Gateways', status: 'Operational', uptime: '99.98%' },
  { name: 'AI Coach LLM Stream Engines', status: 'Operational', uptime: '99.95%' },
  { name: 'Database Clusters', status: 'Operational', uptime: '100.00%' },
  { name: 'Session Token Authenticators', status: 'Operational', uptime: '99.99%' },
  { name: 'SMTP Email Delivery', status: 'Operational', uptime: '99.91%' }
]

const incidents = [
  { date: 'July 1, 2026', title: 'Session Token Refreshes latency', desc: 'DevOps detected token verification timeouts between 14:00 and 14:32 UTC. Successfully resolved.' }
]

type Health = { status: string; timestamp: string; uptime: number }

async function getHealth(signal: AbortSignal) {
  const { data } = await publicApiClient.get<Health | { data: Health }>('/health', { signal, timeout: 8000 })
  const health = 'data' in data ? data.data : data
  if (health.status !== 'ok' || !Number.isFinite(health.uptime) || !Number.isFinite(Date.parse(health.timestamp))) {
    throw new Error('Health status is unavailable')
  }
  return health
}

export default function StatusPage() {
  const health = useQuery({
    queryKey: ['public-api-health'],
    queryFn: ({ signal }) => getHealth(signal),
    refetchInterval: 60_000,
    retry: false,
  })
  const current = health.isError ? undefined : health.data
  const Icon = current ? CheckCircle : health.isPending ? Activity : AlertCircle
  const breadcrumbs = [
    { label: 'Resources', href: '#' },
    { label: 'Status' }
  ]

  return (
    <PageShell
      title="System Status"
      description="Live API availability and the published service and incident reference for Zero Noise CEO OS."
      breadcrumbs={breadcrumbs}
    >
      <div className="space-y-10 pb-16 max-w-3xl mx-auto">
        
        {/* Overall Status Banner */}
        <div className="zn-site-card p-6 flex flex-wrap items-center gap-4">
          <span className="zn-knowledge-icon">
            <Icon size={22} aria-hidden="true" />
          </span>
          <div className="flex-1" role="status">
            <h2 className="text-sm font-bold">{current ? 'API reachable' : health.isPending ? 'Checking API availability' : 'Live API status unavailable'}</h2>
            {current && <p>Process uptime: {Math.floor(current.uptime / 60).toLocaleString()} min · Checked <time dateTime={current.timestamp}>{new Date(current.timestamp).toLocaleTimeString()}</time></p>}
            {health.isError && <p>The health check did not return a verified result.</p>}
          </div>
          <button type="button" className="zn-site-card zn-site-card--interactive px-4 py-2 text-sm"
            onClick={() => health.refetch()} disabled={health.isFetching}>Refresh status</button>
        </div>

        {/* Services List */}
        <div className="space-y-3">
          <h2 className="px-1">Active Modules</h2>
          <p className="zn-site-status-note px-1">Reference snapshot · Overall uptime: 99.97%. The live health endpoint reports API availability only.</p>
          <div className="bg-white/5 border border-white/5 rounded-2xl overflow-hidden divide-y divide-white/5">
            {services.map((ser, idx) => (
              <div key={idx} className="p-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white">{relLink(ser.name)}</h4>
                  <p className="text-[10px] text-[#A6B0CF]/50">Uptime: {ser.uptime}</p>
                </div>
                
                <span className="zn-knowledge-label">
                  {ser.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Incidents timeline */}
        <div className="space-y-3">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#A6B0CF]/55 px-1">Incidents History</span>
          <div className="bg-white/5 border border-white/5 rounded-2xl p-5 space-y-4">
            {incidents.map((inc, idx) => (
              <div key={idx} className="space-y-2 border-l-2 border-[#FF5D73] pl-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-white">{inc.title}</h4>
                  <span className="text-[9px] text-[#A6B0CF]/50">{inc.date}</span>
                </div>
                <p className="text-[11px] text-[#A6B0CF]/70 leading-relaxed">{inc.desc}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </PageShell>
  )
}

function relLink(name: string) {
  return name
}
