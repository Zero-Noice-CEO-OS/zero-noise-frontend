'use client'

import { useId, useState } from 'react'
import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { ArrowLeft, Plus, Calendar, Award, Sparkles } from 'lucide-react'
import Modal from '@/components/Modal'
import { useSkill, useSkillEntries, useLogSkillEntryMutation } from '@/hooks/useSkills'

const PREDEFINED_SKILLS = [
  'Reading',
  'Writing',
  'Speaking',
  'Articulation',
  'Storytelling',
  'Strategy',
  'Decision Making',
  'Listening',
  'Information Processing',
  'Negotiation',
  'Leadership',
]

const DIMENSIONS = [
  { key: 'speed', label: 'Speed', desc: 'Execution speed and agility' },
  { key: 'quality', label: 'Quality', desc: 'Fidelity of generated artifacts' },
  { key: 'consistency', label: 'Consistency', desc: 'Daily execution stability' },
  { key: 'depth', label: 'Depth', desc: 'Comprehensive domain knowledge' },
  { key: 'retention', label: 'Retention', desc: 'Information recall speed and precision' },
  { key: 'application', label: 'Application', desc: 'Pragmatic capability deployment' },
  { key: 'confidence', label: 'Confidence', desc: 'Self-assured decision capability' },
] as const

const FIRST_ENTRY = { speed: 5, quality: 5, consistency: 5, depth: 5, retention: 5, application: 5, confidence: 5 }

export default function SkillDetail() {
  const params = useParams()
  const searchParams = useSearchParams()
  const skillId = (params?.skillId as string) || (searchParams?.get('id') as string)

  const logFormId = useId()
  const [logOpen, setLogOpen] = useState(false)

  const [draft, setDraft] = useState(FIRST_ENTRY)
  const [notes, setNotes] = useState('')

  const skillQuery = useSkill(skillId)
  const entriesQuery = useSkillEntries(skillId)
  const logMutation = useLogSkillEntryMutation()

  const skill = skillQuery.data
  const entries = entriesQuery.data?.data || []

  const latestEntry = entries[0]
  const usesBaseline = entriesQuery.isSuccess && !latestEntry

  const openEntryForm = () => {
    logMutation.reset()
    const defaults = latestEntry ?? FIRST_ENTRY
    setDraft({
      speed: defaults.speed,
      quality: defaults.quality,
      consistency: defaults.consistency,
      depth: defaults.depth,
      retention: defaults.retention,
      application: defaults.application,
      confidence: defaults.confidence,
    })
    setNotes('')
    setLogOpen(true)
  }

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await logMutation.mutateAsync({
        id: skillId,
        data: {
          ...draft,
          notes: notes || undefined,
        },
      })
      setNotes('')
      setLogOpen(false)
    } catch {
      // Keep the draft open so the user can retry.
    }
  }

  if (skillQuery.isLoading) {
    return (
      <div className="zn-app-card p-12 flex flex-col items-center justify-center min-h-[300px]">
        <div className="w-8 h-8 border-4 border-[#2563d9]/20 border-t-[#2563d9] rounded-full animate-spin" />
        <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] font-bold mt-4 uppercase tracking-wider">
          Syncing skill parameters...
        </p>
      </div>
    )
  }

  if (!skill) {
    return (
      <div className="space-y-6 pb-16">
        <Link
          href="/skills"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#425b76] dark:text-[#b5c9e2] hover:text-[#2563d9] dark:hover:text-[#36d7ff] transition-colors"
        >
          <ArrowLeft size={15} /> Back to Skills
        </Link>
        <div className="zn-app-card p-12 text-center text-sm text-[#425b76] dark:text-[#b5c9e2] font-medium">
          Skill not found.
        </div>
      </div>
    )
  }

  // 7-Point Radar Calculator
  const cx = 50
  const cy = 50
  const r = 38

  const getPt = (val: number, index: number) => {
    const angleDeg = index * (360 / 7)
    const rad = (angleDeg - 90) * (Math.PI / 180)
    const factor = val / 10
    const x = cx + r * factor * Math.cos(rad)
    const y = cy + r * factor * Math.sin(rad)
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }

  const getGridPoints = (scale: number) => {
    return Array.from({ length: 7 }, (_, i) => getPt(scale, i)).join(' ')
  }

  const dimensions = DIMENSIONS.map((dimension) => ({
    ...dimension,
    value: latestEntry?.[dimension.key] ?? 0,
  }))
  const polygonPoints = dimensions.map(({ value }, index) => getPt(value, index)).join(' ')
  const formattedScore = Math.round((usesBaseline ? skill.baselineScore : skill.currentScore) * 10) / 10
  const isPredefined = PREDEFINED_SKILLS.includes(skill.name)

  return (
    <div className="space-y-6 pb-16">
      <Link
        href="/skills"
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#425b76] dark:text-[#b5c9e2] hover:text-[#2563d9] dark:hover:text-[#36d7ff] transition-colors"
      >
        <ArrowLeft size={15} /> Back to Skills
      </Link>

      {/* Header */}
      <div className="zn-app-card zn-page-masthead p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1
              className="zn-app-heading font-bold text-[#12233b] dark:text-white leading-tight"
              style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)' }}
            >
              {skill.name}
            </h1>
            <span
              className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                isPredefined
                  ? 'bg-[#2563d9]/12 border-[#2563d9]/25 text-[#2563d9] dark:text-[#72a7ff]'
                  : 'bg-[#36d7ff]/12 border-[#36d7ff]/30 text-[#087b94] dark:text-[#36d7ff]'
              }`}
            >
              {isPredefined ? 'Predefined' : 'Custom'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-1">
            Configure parameters and track historical entry logs.
          </p>
        </div>

        <button
          type="button"
          onClick={openEntryForm}
          disabled={entriesQuery.isLoading}
          className="px-5 py-2.5 zn-app-btn-primary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-md"
        >
          <Plus size={16} /> Log Skill Entry
        </button>
      </div>

      {/* 3-Column Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 7 Capability Dimensions */}
        <div className="zn-app-card p-6 space-y-5">
          <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#12233b] dark:text-white">
            Capability Dimensions
          </h2>
          <div className="space-y-4">
            {dimensions.map((d) => (
              <div key={d.label} className="space-y-1.5">
                <div className="flex justify-between items-baseline text-xs font-bold text-[#12233b] dark:text-white">
                  <span>{d.label}</span>
                  <span className="text-[#2563d9] dark:text-[#36d7ff]">{latestEntry ? `${d.value}/10` : '—'}</span>
                </div>
                <div className="w-full h-2.5 bg-[#e7eff9] dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#2563d9] to-[#36d7ff] rounded-full transition-all duration-300"
                    style={{ width: `${d.value * 10}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#425b76] dark:text-[#b5c9e2]">{d.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 7-Point Skill Radar */}
        <div className="zn-app-card p-6 flex flex-col items-center justify-between min-h-[340px]">
          <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#12233b] dark:text-white self-start">
            Skill Radar
          </h2>

          <div className="w-64 h-64 sm:w-72 sm:h-72 relative my-auto">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <polygon
                points={getGridPoints(10)}
                fill="none"
                className="stroke-[#2563d9]/25 dark:stroke-white/15"
                strokeWidth="0.6"
              />
              <polygon
                points={getGridPoints(7.5)}
                fill="none"
                className="stroke-[#2563d9]/20 dark:stroke-white/10"
                strokeWidth="0.5"
              />
              <polygon
                points={getGridPoints(5)}
                fill="none"
                className="stroke-[#2563d9]/15 dark:stroke-white/10"
                strokeWidth="0.5"
              />
              <polygon
                points={getGridPoints(2.5)}
                fill="none"
                className="stroke-[#2563d9]/10 dark:stroke-white/10"
                strokeWidth="0.5"
              />

              {Array.from({ length: 7 }).map((_, i) => {
                const pt = getPt(10, i).split(',')
                return (
                  <line
                    key={i}
                    x1="50"
                    y1="50"
                    x2={pt[0]}
                    y2={pt[1]}
                    className="stroke-[#2563d9]/20 dark:stroke-white/12"
                    strokeWidth="0.5"
                  />
                )
              })}

              {latestEntry && (
                <polygon
                  points={polygonPoints}
                  fill="rgba(108, 59, 255, 0.24)"
                  stroke="#36d7ff"
                  strokeWidth="1.6"
                />
              )}

              {latestEntry && dimensions.map(({ key, value }, index) => {
                const pt = getPt(value, index).split(',')
                return <circle key={key} cx={pt[0]} cy={pt[1]} r="2.2" fill="#36d7ff" />
              })}

              {[
                { label: 'SPD', idx: 0 },
                { label: 'QLT', idx: 1 },
                { label: 'CNS', idx: 2 },
                { label: 'DPT', idx: 3 },
                { label: 'RTN', idx: 4 },
                { label: 'APL', idx: 5 },
                { label: 'CFD', idx: 6 },
              ].map((d) => {
                const pt = getPt(11.6, d.idx).split(',')
                return (
                  <text
                    key={d.label}
                    x={pt[0]}
                    y={pt[1]}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-[4.8px] font-bold fill-[#425b76] dark:fill-[#b5c9e2] uppercase"
                  >
                    {d.label}
                  </text>
                )
              })}
            </svg>
          </div>
          <p className="text-[11px] text-[#425b76] dark:text-[#b5c9e2]">
            {usesBaseline ? 'Log a skill entry to see dimension scores.' : '7-dimensional capability radar'}
          </p>
        </div>

        {/* Current Score Card */}
        <div className="zn-app-card-neon p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#12233b] dark:text-white">
                Capability Score
              </h2>
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563d9] to-[#36d7ff] text-white flex items-center justify-center shadow-sm">
                <Award size={18} />
              </span>
            </div>

            <div className="flex items-baseline gap-2 pt-3">
              <span className="zn-app-heading text-5xl font-bold text-[#2563d9] dark:text-[#36d7ff]">
                {formattedScore}
              </span>
              <span className="text-base font-bold text-[#425b76] dark:text-[#b5c9e2]">/10</span>
            </div>

            <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] leading-relaxed">
              {usesBaseline ? 'Starting baseline for this skill.' : 'Updated after each saved skill entry.'}
            </p>
          </div>

          <div className="pt-4 mt-6 border-t border-[#2563d9]/15 dark:border-white/10 flex items-center justify-between text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2]">
            <span>Status</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#36d7ff]/15 text-[#087b94] dark:text-[#36d7ff] font-bold uppercase tracking-wider text-[11px]">
              <Sparkles size={11} /> Active
            </span>
          </div>
        </div>

        {/* Entry Logs History */}
        <div className="zn-app-card p-6 lg:col-span-3 space-y-4">
          <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#12233b] dark:text-white flex items-center gap-2">
            <Calendar size={15} className="text-[#2563d9] dark:text-[#36d7ff]" />
            Entry Logs History
          </h2>

          <div className="overflow-x-auto pt-1" tabIndex={0} role="region" aria-label="Skill entry history">
            <table className="w-full min-w-[39rem] text-left text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
              <thead>
                <tr className="border-b border-[#2563d9]/15 dark:border-white/10 text-[11px] uppercase font-bold">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Speed</th>
                  <th className="py-3 pr-4">Quality</th>
                  <th className="py-3 pr-4">Consistency</th>
                  <th className="py-3 pr-4">3-dimension average</th>
                  <th className="py-3 max-w-xs">Notes</th>
                </tr>
              </thead>
              <tbody>
                {entries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 text-center text-xs text-[#425b76] dark:text-[#b5c9e2] italic uppercase tracking-wider"
                    >
                      No entries logged yet.
                    </td>
                  </tr>
                ) : (
                  entries.map(
                    (entry) => {
                      const entryScore =
                        Math.round(((entry.speed + entry.quality + entry.consistency) / 3) * 10) /
                        10
                      return (
                        <tr
                          key={entry.id}
                          className="border-b border-[#2563d9]/10 dark:border-white/8 last:border-0 hover:bg-[#f5f9fe] dark:hover:bg-white/5 transition-colors"
                        >
                          <td className="py-3.5 pr-4 font-semibold text-[#12233b] dark:text-white">
                            {new Date(entry.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 pr-4">{entry.speed}/10</td>
                          <td className="py-3.5 pr-4">{entry.quality}/10</td>
                          <td className="py-3.5 pr-4">{entry.consistency}/10</td>
                          <td className="py-3.5 pr-4 font-bold text-[#2563d9] dark:text-[#36d7ff]">
                            {entryScore}/10
                          </td>
                          <td className="py-3.5 max-w-xs truncate text-[#12233b]/80 dark:text-white/80">
                            {entry.notes || '-'}
                          </td>
                        </tr>
                      )
                    }
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Log Skill Entry Modal */}
      <Modal open={logOpen} onClose={() => {
        if (!logMutation.isPending) setLogOpen(false)
      }} title="Log Skill Entry" footer={
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => setLogOpen(false)}
            disabled={logMutation.isPending}
            className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            form={logFormId}
            disabled={logMutation.isPending}
            className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
          >
            {logMutation.isPending ? 'Saving...' : 'Save Entry'}
          </button>
        </div>
      }>
        <form id={logFormId} onSubmit={handleLogSubmit} className="space-y-4">
          {DIMENSIONS.map(({ key, label }) => (
            <div key={key} className="space-y-1.5">
              <div className="flex justify-between items-baseline text-xs font-bold text-[#12233b] dark:text-white">
                <label htmlFor={`skill-entry-${key}`}>{label} Parameter</label>
                <span className="text-[#2563d9] dark:text-[#36d7ff]">{draft[key]}/10</span>
              </div>
              <input
                type="range"
                id={`skill-entry-${key}`}
                min="0"
                max="10"
                value={draft[key]}
                onChange={(e) => {
                  const value = Number(e.target.value)
                  setDraft((previous) => ({ ...previous, [key]: value }))
                }}
                className="w-full accent-[#2563d9] dark:accent-[#36d7ff] cursor-pointer"
              />
            </div>
          ))}

          <div className="space-y-1.5 pt-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
              Notes (Optional)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Reflect on today's skill execution..."
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
            />
          </div>

          {logMutation.isError && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">Could not save the skill entry. Try again.</p>
          )}
        </form>
      </Modal>
    </div>
  )
}
