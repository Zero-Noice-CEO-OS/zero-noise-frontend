'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { Plus, TrendingUp, Award, Brain, ArrowRight } from 'lucide-react'
import Modal from '@/components/Modal'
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

/**
 * Simple 7-day sparkline comparing previous vs current window averages.
 * Renders two bars (prev / current) plus a trend line for daily breakdown.
 */
function CompoundSparkline({
  data,
}: {
  data: Array<{ date: string; score: number }>;
}) {
  if (!data || data.length === 0) return null
  const scores = data.map((d) => d.score)
  const max = Math.max(10, ...scores)
  const min = 0
  const range = max - min || 1
  const width = 100
  const height = 30
  const stepX = width / (data.length - 1 || 1)

  const pathD = data
    .map((d, i) => {
      const x = i * stepX
      const y = height - ((d.score - min) / range) * height
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  const prevAvg =
    data.length >= 2 ? data.slice(0, Math.ceil(data.length / 2)).reduce((a, b) => a + b.score, 0) / Math.ceil(data.length / 2) : 0
  const currAvg =
    data.length >= 2 ? data.slice(Math.ceil(data.length / 2)).reduce((a, b) => a + b.score, 0) / (data.length - Math.ceil(data.length / 2)) : 0

  return (
    <svg viewBox={`0 0 ${width} ${height + 8}`} className="w-full h-full">
      {/* Daily trend line */}
      <path
        d={pathD}
        className="stroke-current text-[#6C3BFF] dark:text-[#00DDF1]"
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Daily dots */}
      {data.map((d, i) => {
        const x = i * stepX
        const y = height - ((d.score - min) / range) * height
        return (
          <circle
            key={d.date}
            cx={x}
            cy={y}
            r="1.5"
            className="fill-[#6C3BFF] dark:fill-[#00DDF1]"
          />
        )
      })}
      {/* Prev/Current avg bars at bottom */}
      <g className="text-[#47516D] dark:text-[#B9C4DE]">
        <rect
          x="0"
          y={height + 4}
          width="40"
          height="2"
          className="fill-current"
          opacity="0.4"
        />
        <rect
          x="60"
          y={height + 4}
          width="40"
          height="2"
          className="fill-current"
        />
      </g>
      <text x="20" y={height + 8} textAnchor="middle" className="text-[3px] fill-[#47516D] dark:fill-[#B9C4DE]">
        {Math.round(prevAvg * 10) / 10}
      </text>
      <text x="80" y={height + 8} textAnchor="middle" className="text-[3px] fill-[#6C3BFF] dark:fill-[#00DDF1] font-bold">
        {Math.round(currAvg * 10) / 10}
      </text>
    </svg>
  )
}

export default function Skills() {
  const prefersReduced = useReducedMotion()
  const [addOpen, setAddOpen] = useState(false)
  const [name, setName] = useState('')
  const [customName, setCustomName] = useState('')
  const [error, setError] = useState('')
  const [baselineScore, setBaselineScore] = useState<number>(5)

  const skillsQuery = useSkills()
  const summaryQuery = useSkillsSummary()
  const createMutation = useCreateSkillMutation()

  const skills = skillsQuery.data?.data || []
  const summary = summaryQuery.data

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
      <div className="zn-app-card p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 w-48 h-48 rounded-full bg-[#00DDF1]/14 blur-3xl"
        />
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6C3BFF] to-[#00DDF1] text-white flex items-center justify-center shadow-md shrink-0">
            <Brain size={22} />
          </div>
          <div>
            <h1
              className="zn-app-heading font-bold text-[#111735] dark:text-[#F8FAFF] leading-tight"
              style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)' }}
            >
              Skills Matrix
            </h1>
            <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] mt-0.5">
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="zn-app-card zn-app-card-interactive p-5 sm:p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#6C3BFF]/12 text-[#6C3BFF] dark:text-[#8A65F7] flex items-center justify-center shrink-0">
            <Award size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#47516D] dark:text-[#B9C4DE] uppercase tracking-wider">
              Capability Score
            </p>
            <p className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#111735] dark:text-white mt-0.5">
              {summary ? `${Math.round(summary.averageScore * 10) / 10} / 10` : '0 / 10'}
            </p>
          </div>
        </div>

        <div className="zn-app-card zn-app-card-interactive p-5 sm:p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#00DDF1]/12 text-[#0099AD] dark:text-[#00DDF1] flex items-center justify-center shrink-0">
            <Brain size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#47516D] dark:text-[#B9C4DE] uppercase tracking-wider">
              Total Tracked
            </p>
            <p className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#111735] dark:text-white mt-0.5">
              {summary ? `${summary.totalTracked} Core Skills` : '0 Skills'}
            </p>
          </div>
        </div>

        <div className="zn-app-card zn-app-card-interactive p-5 sm:p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#5265F5]/12 text-[#5265F5] dark:text-[#00DDF1] flex items-center justify-center shrink-0">
            <TrendingUp size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#47516D] dark:text-[#B9C4DE] uppercase tracking-wider">
              Monthly Growth
            </p>
            <p className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#0099AD] dark:text-[#00DDF1] mt-0.5">
              {summary ? `+${Math.round(summary.monthlyGrowth * 10) / 10} Avg` : '+0.0 Avg'}
            </p>
          </div>
        </div>
      </div>

      {/* Compound Index Card (PRD Section 8: 7-day rolling improvement) */}
      <div className="zn-app-card zn-app-card-interactive p-5 sm:p-6 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 w-40 h-40 rounded-full bg-[#6C3BFF]/10 blur-3xl"
        />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6C3BFF] to-[#00DDF1] text-white flex items-center justify-center shadow-md shrink-0">
              <TrendingUp size={22} />
            </div>
            <div>
              <p className="text-xs font-bold text-[#47516D] dark:text-[#B9C4DE] uppercase tracking-wider">
                Compound Index (7-Day Rolling)
              </p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <p className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#111735] dark:text-white">
                  {summary?.compoundIndex
                    ? `${summary.compoundIndex.percentageDelta >= 0 ? '+' : ''}${Math.round(
                        summary.compoundIndex.percentageDelta * 10
                      ) / 10}%`
                    : '—'}
                </p>
                {summary?.compoundIndex && (
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                      summary.compoundIndex.compoundingStatus === 'Compounding'
                        ? 'text-[#0099AD] dark:text-[#00DDF1] bg-[#00DDF1]/12'
                        : summary.compoundIndex.compoundingStatus === 'Regressing'
                        ? 'text-red-500 bg-red-500/12'
                        : 'text-[#47516D] dark:text-[#B9C4DE] bg-[#EDF1FF] dark:bg-white/10'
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
          <div className="flex items-center gap-6 text-xs font-semibold text-[#47516D] dark:text-[#B9C4DE]">
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-wider">Prev 7d</p>
              <p className="zn-app-heading text-lg font-bold text-[#111735] dark:text-white">
                {summary?.compoundIndex?.previous7DayAvg !== null &&
                summary?.compoundIndex?.previous7DayAvg !== undefined
                  ? `${Math.round(summary.compoundIndex.previous7DayAvg * 10) / 10}`
                  : '—'}
              </p>
            </div>
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-wider">Current 7d</p>
              <p className="zn-app-heading text-lg font-bold text-[#111735] dark:text-white">
                {summary?.compoundIndex
                  ? `${Math.round(summary.compoundIndex.current7DayAvg * 10) / 10}`
                  : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* 7-day sparkline */}
        {summary?.compoundIndex?.dailyBreakdown &&
        summary.compoundIndex.dailyBreakdown.length > 0 ? (
          <div className="mt-5 h-14 w-full">
            <CompoundSparkline data={summary.compoundIndex.dailyBreakdown} />
          </div>
        ) : null}
      </div>

      {/* Skills Deck */}
      {skillsQuery.isLoading ? (
        <div className="zn-app-card p-12 flex flex-col items-center justify-center min-h-[280px]">
          <div className="w-8 h-8 border-4 border-[#6C3BFF]/20 border-t-[#6C3BFF] rounded-full animate-spin" />
          <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] font-bold mt-4 uppercase tracking-wider">
            Loading capability indexes...
          </p>
        </div>
      ) : skills.length === 0 ? (
        <div className="zn-app-card p-12 text-center text-sm text-[#47516D] dark:text-[#B9C4DE] font-medium">
          No tracked skills found. Log a skill to initialize capability mapping.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.map((skill) => {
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
                      <h3 className="zn-app-heading text-lg font-bold text-[#111735] dark:text-white group-hover:text-[#6C3BFF] dark:group-hover:text-[#00DDF1] transition-colors">
                        {skill.name}
                      </h3>
                      <span className="text-[11px] font-bold text-[#0099AD] dark:text-[#00DDF1] bg-[#00DDF1]/12 px-2.5 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                        <TrendingUp size={11} /> {trendStr}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-1.5 mt-3">
                      <p className="zn-app-heading text-3xl font-bold text-[#111735] dark:text-white">
                        {currentVal}
                      </p>
                      <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] font-semibold">
                        /10 score
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-4">
                    <div className="h-9 w-full opacity-85 group-hover:opacity-100 transition-opacity">
                      <svg
                        viewBox="0 0 100 30"
                        className="w-full h-full stroke-current fill-none text-[#6C3BFF] dark:text-[#00DDF1]"
                      >
                        <path
                          d={sparklineD}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>

                    <div className="h-2 bg-[#EDF1FF] dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#6C3BFF] to-[#00DDF1] rounded-full transition-all duration-500"
                        style={{ width: `${displayProgress}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-bold text-[#6C3BFF] dark:text-[#00DDF1] inline-flex items-center gap-1 group-hover:gap-2 transition-all">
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
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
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
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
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
          <div className="flex justify-end gap-3 pt-4 border-t border-[#6C3BFF]/10 dark:border-white/10 mt-6">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#6C3BFF]/20 dark:border-white/15 text-[#111735] dark:text-white text-xs font-semibold"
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
