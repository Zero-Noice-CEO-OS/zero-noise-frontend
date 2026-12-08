'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { Plus, TrendingUp, Award, Brain, ArrowRight } from 'lucide-react'
import Modal from '@/components/Modal'
import WorkspaceState from '@/components/WorkspaceState'
import {
  compoundComparisonLabel, compoundPercent, CompoundIndexChange, CompoundIndexTrend,
} from '@/components/CompoundIndexTrend'
import { useSkills, useSkillsSummary, useCreateSkillMutation } from '@/hooks/useSkills'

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

export default function Skills() {
  const prefersReduced = useReducedMotion()
  const [addOpen, setAddOpen] = useState(false)
  const [name, setName] = useState('')
  const [customName, setCustomName] = useState('')
  const [error, setError] = useState('')
  const [skillSearch, setSkillSearch] = useState('')
  const [skillView, setSkillView] = useState<'grid' | 'list'>('grid')
  const [baselineScore, setBaselineScore] = useState<number>(5)

  const skillsQuery = useSkills()
  const summaryQuery = useSkillsSummary()
  const createMutation = useCreateSkillMutation()

  const skills = skillsQuery.data?.data || []
  const summary = summaryQuery.data
  const visibleSkills = skills.filter((skill) => skill.name.toLowerCase().includes(skillSearch.trim().toLowerCase()))
  const radar = skills.slice(0, 5)
  const radarPoint = (score: number, index: number) => {
    const angle = 2 * Math.PI * index / radar.length - Math.PI / 2
    const radius = Math.min(10, Math.max(0, score)) * 7.5
    return `${90 + radius * Math.cos(angle)},${90 + radius * Math.sin(angle)}`
  }

  const availableSkills = PREDEFINED_SKILLS.filter(
    (skillName) => !skills.some((s: { name: string; archived?: boolean }) => s.name === skillName && !s.archived)
  )

  const handleOpenAdd = () => {
    setName(availableSkills[0] || 'Other')
    setCustomName('')
    setError('')
    setBaselineScore(5)
    setAddOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const finalName = name === 'Other' ? customName.trim() : name.trim()
    if (!finalName) {
      setError('Skill name is required')
      return
    }
    const isDuplicate = skills.some(
      (s: { name: string; archived?: boolean }) => s.name.toLowerCase() === finalName.toLowerCase() && !s.archived
    )
    if (isDuplicate) {
      setError('You are already tracking this skill')
      return
    }
    try {
      await createMutation.mutateAsync({ name: finalName, baselineScore })
      setName('')
      setCustomName('')
      setError('')
      setBaselineScore(5)
      setAddOpen(false)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      {/* Header Banner */}
      <div className="zn-app-card zn-page-masthead p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 w-48 h-48 rounded-full bg-[#36d7ff]/14 blur-3xl"
        />
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563d9] to-[#36d7ff] text-white flex items-center justify-center shadow-md shrink-0">
            <Brain size={22} />
          </div>
          <div>
            <h1
              className="zn-app-heading font-bold text-[#12233b] dark:text-[#f4f9ff] leading-tight"
              style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)' }}
            >
              Skills Matrix
            </h1>
            <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
              Refine core executive capabilities with structured logs.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="relative z-10 px-5 py-2.5 zn-app-btn-primary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-md"
        >
          <Plus size={16} /> Add Skill
        </button>
      </div>

      {/* Top Overview Widgets */}
      <div className="zn-metric-grid">
        <div className="zn-app-card zn-app-card-interactive p-5 sm:p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#2563d9]/12 text-[#2563d9] dark:text-[#72a7ff] flex items-center justify-center shrink-0">
            <Award size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#425b76] dark:text-[#b5c9e2] uppercase tracking-wider">
              Capability Score
            </p>
            <p className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#12233b] dark:text-white mt-0.5">
              {summary ? `${Math.round(summary.averageScore * 10) / 10} / 10` : '0 / 10'}
            </p>
          </div>
        </div>

        <div className="zn-app-card zn-app-card-interactive p-5 sm:p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#36d7ff]/12 text-[#087b94] dark:text-[#36d7ff] flex items-center justify-center shrink-0">
            <Brain size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#425b76] dark:text-[#b5c9e2] uppercase tracking-wider">
              Total Tracked
            </p>
            <p className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#12233b] dark:text-white mt-0.5">
              {summary?.totalTracked ?? skills.length} Core Skills
            </p>
          </div>
        </div>

        <div className="zn-app-card zn-app-card-interactive p-5 sm:p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#4f7cff]/12 text-[#4f7cff] dark:text-[#36d7ff] flex items-center justify-center shrink-0">
            <TrendingUp size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#425b76] dark:text-[#b5c9e2] uppercase tracking-wider">
              Monthly Growth
            </p>
            <p className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#087b94] dark:text-[#36d7ff] mt-0.5">
              {summary ? `+${Math.round(summary.monthlyGrowth * 10) / 10} Avg` : '+0.0 Avg'}
            </p>
          </div>
        </div>
      </div>

      <div className="zn-skill-inspection">
      <section className="zn-app-card p-5 sm:p-6 space-y-4" aria-labelledby="skills-radar-heading">
        <h2 id="skills-radar-heading" className="zn-app-heading">Capability Radar</h2>
        {radar.length ? (
          <div className="zn-skill-radar" data-radar={radar.length >= 3}>
            {radar.length >= 3 && <svg viewBox="0 0 180 180" aria-hidden="true">
              {[2, 4, 6, 8, 10].map((level) => <polygon key={level}
                points={radar.map((_, index) => radarPoint(level, index)).join(' ')}
                fill="none" stroke="var(--zn-border)" />)}
              {radar.map((skill, index) => <polyline key={skill.id}
                points={`90,90 ${radarPoint(10, index)}`} stroke="var(--zn-border)" />)}
              <polygon points={radar.map((skill, index) => radarPoint(skill.currentScore, index)).join(' ')}
                fill="var(--zn-ring)" stroke="var(--zn-highlight)" strokeWidth="2.5" />
            </svg>}
            <dl>{radar.map((skill) => <div key={skill.id}><dt>{skill.name}</dt><dd>{Math.round(skill.currentScore * 10) / 10} / 10</dd></div>)}</dl>
          </div>
        ) : <p className="text-sm text-textSecondary">Log a skill to initialize capability mapping.</p>}
      </section>
      {/* Compound Index Card (PRD Section 8: 7-day rolling improvement) */}
      <div className="zn-app-card zn-app-card-interactive p-5 sm:p-6 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 w-40 h-40 rounded-full bg-[#2563d9]/10 blur-3xl"
        />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563d9] to-[#36d7ff] text-white flex items-center justify-center shadow-md shrink-0">
              <TrendingUp size={22} />
            </div>
            <div>
              <p className="text-xs font-bold text-[#425b76] dark:text-[#b5c9e2] uppercase tracking-wider">
                Compound Index (7-Day Rolling)
              </p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <p className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#12233b] dark:text-white">
                  {compoundPercent(summary?.compoundIndex)}
                </p>
                {summary?.compoundIndex && (
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                      summary.compoundIndex.compoundingStatus === 'Compounding'
                        ? 'text-[#087b94] dark:text-[#36d7ff] bg-[#36d7ff]/12'
                        : summary.compoundIndex.compoundingStatus === 'Regressing'
                        ? 'text-red-500 bg-red-500/12'
                        : 'text-[#425b76] dark:text-[#b5c9e2] bg-[#e7eff9] dark:bg-white/10'
                    }`}
                  >
                    <TrendingUp
                      size={11}
                      className={
                        summary.compoundIndex.compoundingStatus === 'Regressing' ? 'rotate-180' : ''
                      }
                    />
                    {summary.compoundIndex.compoundingStatus}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6 text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2]">
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-wider">{compoundComparisonLabel(summary?.compoundIndex)}</p>
              <p className="zn-app-heading text-lg font-bold text-[#12233b] dark:text-white">
                {summary?.compoundIndex?.previous7DayAvg !== null &&
                summary?.compoundIndex?.previous7DayAvg !== undefined
                  ? `${Math.round(summary.compoundIndex.previous7DayAvg * 10) / 10}`
                  : '—'}
              </p>
            </div>
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-wider">Current 7d</p>
              <p className="zn-app-heading text-lg font-bold text-[#12233b] dark:text-white">
                {summary?.compoundIndex?.hasCurrentEntries
                  ? summary.compoundIndex.current7DayAvg
                  : '—'}
              </p>
            </div>
          </div>
        </div>

        {summary?.compoundIndex && (
          <div className="mt-3 text-xs text-[#425b76] dark:text-[#b5c9e2]">
            <CompoundIndexChange index={summary.compoundIndex} />
          </div>
        )}
        {summary?.compoundIndex?.hasCurrentEntries && (
          <div className="mt-3 h-14 w-full">
            <CompoundIndexTrend data={summary.compoundIndex.dailyBreakdown} />
          </div>
        )}
      </div>

      </div>

      <div className="zn-app-card zn-skills-toolbar" role="search" aria-label="Find a tracked skill">
        <input type="search" aria-label="Search tracked skills" placeholder="Search tracked skills…" value={skillSearch}
          onChange={(event) => setSkillSearch(event.target.value)} className="zn-app-input px-3 py-2 text-sm" />
        <div role="group" aria-label="Skills layout" className="zn-skill-view">
          <button type="button" aria-pressed={skillView === 'grid'} onClick={() => setSkillView('grid')}>Grid</button>
          <button type="button" aria-pressed={skillView === 'list'} onClick={() => setSkillView('list')}>List</button>
        </div>
      </div>

      {/* Skills Deck */}
      {skillsQuery.isLoading ? (
        <WorkspaceState kind="loading">Loading tracked skills...</WorkspaceState>
      ) : skillsQuery.isError && !skillsQuery.data ? (
        <WorkspaceState kind="error" action={
          <button type="button" className="zn-app-btn-secondary min-h-10 px-4 text-sm" onClick={() => void skillsQuery.refetch()}>Try again</button>
        }>
          Could not load tracked skills.
        </WorkspaceState>
      ) : skills.length === 0 ? (
        <WorkspaceState kind="empty">
          No tracked skills found. Log a skill to initialize capability mapping.
        </WorkspaceState>
      ) : visibleSkills.length === 0 ? (
        <WorkspaceState kind="empty">No tracked skills match your search.</WorkspaceState>
      ) : (
        <div className="zn-skill-deck" data-view={skillView}>
          {visibleSkills.map((skill) => {
            const currentVal = Math.round(skill.currentScore * 10) / 10
            const displayProgress = Math.min(100, Math.max(0, skill.currentScore * 10))
            const trendStr =
              skill.currentScore >= skill.baselineScore
                ? `+${(skill.currentScore - skill.baselineScore).toFixed(1)}`
                : `${(skill.currentScore - skill.baselineScore).toFixed(1)}`
            const realSparkline = [skill.baselineScore, skill.currentScore]
            const sparklineD = `M 0,${(30 - Math.min(10, Math.max(0, realSparkline[0])) * 3).toFixed(
              1
            )} L 100,${(30 - Math.min(10, Math.max(0, realSparkline[1])) * 3).toFixed(1)}`

            return (
              <Link key={skill.id} href={`/skills/detail/?id=${skill.id}`}>
                <motion.div
                  whileHover={prefersReduced ? undefined : { y: -3 }}
                  className="zn-app-card zn-app-card-interactive p-6 flex flex-col justify-between min-h-[235px] group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="zn-app-heading text-lg font-bold text-[#12233b] dark:text-white group-hover:text-[#2563d9] dark:group-hover:text-[#36d7ff] transition-colors">
                        {skill.name}
                      </h3>
                      <span className="text-[11px] font-bold text-[#087b94] dark:text-[#36d7ff] bg-[#36d7ff]/12 px-2.5 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                        <TrendingUp size={11} /> {trendStr}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-1.5 mt-3">
                      <p className="zn-app-heading text-3xl font-bold text-[#12233b] dark:text-white">
                        {currentVal}
                      </p>
                      <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] font-semibold">
                        /10 score
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-4">
                    <div className="h-9 w-full opacity-85 group-hover:opacity-100 transition-opacity">
                      <svg
                        viewBox="0 0 100 30"
                        className="w-full h-full stroke-current fill-none text-[#2563d9] dark:text-[#36d7ff]"
                      >
                        <path
                          d={sparklineD}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>

                    <div className="h-2 bg-[#e7eff9] dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#2563d9] to-[#36d7ff] rounded-full transition-all duration-500"
                        style={{ width: `${displayProgress}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-bold text-[#2563d9] dark:text-[#36d7ff] inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                        View Details <ArrowRight size={13} />
                      </span>
                    </div>
                  </div>
                </motion.div>
              </Link>
            )
          })}
        </div>
      )}

      {/* Add Skill Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Skill">
        <form className="space-y-4" onSubmit={handleSave}>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
              Skill Name
            </label>
            <select
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
            >
              {availableSkills.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
              <option value="Other">Other...</option>
            </select>
          </div>
          {name === 'Other' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                Custom Skill Name
              </label>
              <input
                required
                value={customName}
                onChange={(e) => {
                  setCustomName(e.target.value)
                  setError('')
                }}
                placeholder="e.g. Public Speaking"
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              />
            </div>
          )}
          {error && <p className="text-xs font-semibold text-red-500">{error}</p>}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
              Baseline Score (1-10)
            </label>
            <input
              required
              type="number"
              value={baselineScore}
              onChange={(e) => setBaselineScore(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              min="1"
              max="10"
              placeholder="5"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-[#2563d9]/10 dark:border-white/10 mt-6">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
            >
              {createMutation.isPending ? 'Saving...' : 'Save Skill'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
