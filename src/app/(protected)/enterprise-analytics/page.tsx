'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Download, LockKeyhole } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { downloadBillingFile, organizationBilling, type EnterpriseReport } from '@/services/organization-billing'
import { v2Service } from '@/services/v2-service'

const card = 'zn-app-card space-y-3 p-5 sm:p-6'
const muted = 'text-sm text-[#425b76] dark:text-[#b5c9e2]'
const input = 'zn-app-input w-full px-3 py-2.5 text-sm'
const button = 'zn-app-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50'

function format(value: number | null, suffix = '') {
  return value == null ? '—' : value.toLocaleString(undefined, { maximumFractionDigits: 2 }) + suffix
}

function Trend({ title, values, max }: { title: string; values: (number | null)[]; max: number }) {
  const points = values.map((score, index) => score === null ? null : {
    x: 5 + 290 * index / Math.max(1, values.length - 1),
    y: 83 - score * 76 / max,
  })
  const path = points.map((p, i) => p ? (points[i - 1] ? 'L' : 'M') + p.x + ',' + p.y : '').join(' ')
  return (
    <div className={card}>
      <h3 className="zn-app-heading font-bold">{title}</h3>
      {points.some(Boolean) ? <svg role="img" aria-label={title + ' by day'} viewBox="0 0 300 90" className="h-24 w-full text-[#2563d9] dark:text-[#36d7ff]">
        <path d={path} fill="none" stroke="currentColor" strokeWidth={2} />
        {points.map((p, i) => p && <circle key={i} cx={p.x} cy={p.y} r={2} fill="currentColor" />)}
      </svg> : <p className={muted}>No data for this range.</p>}
    </div>
  )
}

function Report({ report }: { report: EnterpriseReport }) {
  const { summary, days } = report
  const figures = [
    ['CEO Score', format(summary.ceoScore, ' / 100')],
    ['Deep work', format(summary.deepWorkHours, ' h')],
    ['Waste ratio', format(summary.wastePercent, '%')],
    ['Shared goal completion', format(summary.goalCompletionPercent, '%')],
    ['7-day capability growth', format(summary.capabilityGrowth, ' pts')],
  ]
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {figures.map(([label, value]) => <div className={card} key={label}><p className={muted}>{label}</p><p className="zn-app-heading text-2xl font-bold">{value}</p></div>)}
      </div>
      <p className={muted}>{report.members} current team members · {summary.completedGoals} of {summary.sharedGoals} shared goals complete</p>
      <div className="grid gap-4 md:grid-cols-2">
        <Trend title="CEO Score trend" values={days.map((day) => day.ceoScore)} max={100} />
        <Trend title="Capability Score trend" values={days.map((day) => day.capabilityScore)} max={10} />
      </div>
      <section className={card}>
        <h3 className="zn-app-heading font-bold">Daily performance</h3>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Daily performance table">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className={muted}><tr>{['Date', 'CEO Score', 'Deep work', 'Waste ratio', 'Capability'].map((label) => <th key={label} className="p-2">{label}</th>)}</tr></thead>
            <tbody>{[...days].reverse().map((day) => <tr className="border-t border-[#2563d9]/15" key={day.date}>
              <td className="p-2">{day.date}</td><td className="p-2">{format(day.ceoScore)}</td>
              <td className="p-2">{format(day.deepWorkHours, ' h')}</td><td className="p-2">{format(day.wastePercent, '%')}</td>
              <td className="p-2">{format(day.capabilityScore)}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default function EnterpriseAnalyticsPage() {
  const { user, isLoading } = useAuth()
  const teams = useQuery({ queryKey: ['workspace-tools', user?.id, 'teams'], queryFn: v2Service.teams, enabled: !!user, retry: false })
  const [selected, setSelected] = useState('')
  const [range, setRange] = useState({ from: '', to: '' })
  const [draft, setDraft] = useState({ from: '', to: '' })
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState('')

  useEffect(() => {
    const to = new Date().toISOString().slice(0, 10)
    const from = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10)
    setRange({ from, to }); setDraft({ from, to })
    const team = new URLSearchParams(window.location.search).get('team')
    if (team) setSelected(team)
  }, [])

  const chosen = teams.data?.find(({ team }) => team.id === selected) ?? teams.data?.[0]
  const teamId = chosen?.team.id ?? ''
  const report = useQuery({
    queryKey: ['enterprise-coaching', user?.id, teamId, range],
    queryFn: () => organizationBilling.report(teamId, range.from, range.to),
    retry: false,
    enabled: !!user && !!teamId && !!range.from && !!range.to,
  })
  const denied = isAxiosError(report.error) && report.error.response?.status === 403

  async function exportReport() {
    setExporting(true); setExportError('')
    try {
      const file = await organizationBilling.export(teamId, range.from, range.to)
      downloadBillingFile(file, 'enterprise-coaching-' + range.from + '-to-' + range.to + '.csv')
    } catch {
      setExportError('Could not export this report. Check the team’s plan and try again.')
    } finally {
      setExporting(false)
    }
  }

  if (isLoading) return <p role="status">Loading analytics…</p>
  if (!user) return <Link href="/login" className="underline">Sign in to view team analytics</Link>
  return (
    <div className="space-y-5 pb-12 text-[#12233b] dark:text-white">
      <header className="zn-app-card zn-page-masthead p-5 sm:p-7 space-y-2">
        <Link href="/subscription#organization-plans" className="text-sm font-semibold text-[#2563d9] underline dark:text-[#36d7ff]">Organization plans</Link>
        <h1 className="zn-app-heading text-3xl font-bold">Enterprise Coaching Analytics</h1>
        <p className={muted}>Team-level trends and execution metrics. Waste ratio uses activity minutes in the Waste category. Goal completion reflects shared goals.</p>
      </header>
      {teams.isError && <p role="alert" className={muted}>Could not load your teams.</p>}
      {!!teams.data && !chosen && <div className={card}><p>Join or create a team to view its plan and analytics.</p><Link href="/workspace-tools" className="underline">Open team tools</Link></div>}
      {chosen && <form className={card} onSubmit={(event) => { event.preventDefault(); setRange(draft); setExportError('') }}>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1.5 text-sm"><span className="font-semibold">Team</span><select className={input} value={teamId} onChange={(event) => { setSelected(event.target.value); setExportError('') }}>
            {teams.data?.map(({ team }) => <option key={team.id} value={team.id}>{team.name}</option>)}
          </select></label>
          <label className="space-y-1.5 text-sm"><span className="font-semibold">From</span><input type="date" required className={input} value={draft.from} onChange={(event) => setDraft({ ...draft, from: event.target.value })} /></label>
          <label className="space-y-1.5 text-sm"><span className="font-semibold">To</span><input type="date" required className={input} value={draft.to} onChange={(event) => setDraft({ ...draft, to: event.target.value })} /></label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={button}>Apply dates</button>
          {report.data && <button type="button" className={button} onClick={() => void exportReport()} disabled={exporting}><Download size={15} /> Export CSV</button>}
        </div>
        {exportError && <p role="alert" className={muted}>{exportError}</p>}
      </form>}
      {chosen && report.isPending && <p role="status" className={muted}>Loading the cohort report…</p>}
      {denied && <section className={card}>
        <h2 className="flex items-center gap-2 font-bold"><LockKeyhole size={16} /> Enterprise plan required</h2>
        <p className={muted}>{chosen?.role === 'Owner' ? 'Upgrade this team to Enterprise for coaching reports and CSV exports.' : 'Ask your team owner to upgrade this team to Enterprise.'}</p>
        {chosen?.role === 'Owner' && <Link className={button} href={'/subscription?orgPlan=Enterprise&team=' + teamId + '#organization-plans'}>View Enterprise plan</Link>}
      </section>}
      {report.isError && !denied && <p role="alert" className={muted}>Could not load this report. Choose a date range of 92 days or fewer and try again.</p>}
      {report.data && <Report report={report.data} />}
    </div>
  )
}
