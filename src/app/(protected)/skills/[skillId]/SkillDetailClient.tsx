'use client'

import { useState, useEffect } from 'react'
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

export default function SkillDetail() {
  const params = useParams()
  const searchParams = useSearchParams()
  const skillId = (params?.skillId as string) || (searchParams?.get('id') as string)

  const [logOpen, setLogOpen] = useState(false)

  // 7-Dimensional Capability Model: Speed, Quality, Consistency, Depth, Retention, Application, Confidence
  const [speed, setSpeed] = useState(0)
  const [quality, setQuality] = useState(0)
  const [consistency, setConsistency] = useState(0)
  const [depth, setDepth] = useState(0)
  const [retention, setRetention] = useState(0)
  const [application, setApplication] = useState(0)
  const [confidence, setConfidence] = useState(0)
  const [notes, setNotes] = useState('')

  const skillQuery = useSkill(skillId)
  const entriesQuery = useSkillEntries(skillId)
  const logMutation = useLogSkillEntryMutation()

  const skill = skillQuery.data
  const entries = entriesQuery.data?.data || []

  useEffect(() => {
    if (entries.length > 0) {
      setSpeed(entries[0].speed || 0)
      setQuality(entries[0].quality || 0)
      setConsistency(entries[0].consistency || 0)
      setDepth(entries[0].depth || 0)
      setRetention(entries[0].retention || 0)
      setApplication(entries[0].application || 0)
      setConfidence(entries[0].confidence || 0)
    }
  }, [entries])

  useEffect(() => {
    if (logOpen && entries.length === 0) {
      setSpeed(5)
      setQuality(5)
      setConsistency(5)
      setDepth(5)
      setRetention(5)
      setApplication(5)
      setConfidence(5)
    }
  }, [logOpen, entries])

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await logMutation.mutateAsync({
        id: skillId,
        data: {
          speed,
          quality,
          consistency,
          depth,
          retention,
          application,
          confidence,
          notes: notes || undefined,
        },
      })
      setNotes('')
      setLogOpen(false)
    } catch (err) {
      console.error(err)
    }
  }

  if (skillQuery.isLoading) {
    return (
      <div className="zn-app-card p-12 flex flex-col items-center justify-center min-h-[300px]">
        <div className="w-8 h-8 border-4 border-[#6C3BFF]/20 border-t-[#6C3BFF] rounded-full animate-spin" />
        <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] font-bold mt-4 uppercase tracking-wider">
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
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
        >
          <ArrowLeft size={15} /> Back to Skills
        </Link>
        <div className="zn-app-card p-12 text-center text-sm text-[#47516D] dark:text-[#B9C4DE] font-medium">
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

  const polygonPoints = [
    getPt(speed, 0),
    getPt(quality, 1),
    getPt(consistency, 2),
    getPt(depth, 3),
    getPt(retention, 4),
    getPt(application, 5),
    getPt(confidence, 6),
  ].join(' ')

  const formattedScore = entries.length === 0 ? 0 : Math.round(skill.currentScore * 10) / 10
  const isPredefined = PREDEFINED_SKILLS.includes(skill.name)

  return (
    <div className="space-y-6 pb-16">
      <Link
        href="/skills"
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
      >
        <ArrowLeft size={15} /> Back to Skills
      </Link>

      {/* Header */}
      <div className="zn-app-card p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1
              className="zn-app-heading font-bold text-[#111735] dark:text-white leading-tight"
              style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)' }}
            >
              {skill.name}
            </h1>
            <span
              className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                isPredefined
                  ? 'bg-[#6C3BFF]/12 border-[#6C3BFF]/25 text-[#6C3BFF] dark:text-[#8A65F7]'
                  : 'bg-[#00DDF1]/12 border-[#00DDF1]/30 text-[#0099AD] dark:text-[#00DDF1]'
              }`}
            >
              {isPredefined ? 'Predefined' : 'Custom'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] mt-1">
            Configure parameters and track historical entry logs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLogOpen(true)}
          className="px-5 py-2.5 zn-app-btn-primary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-md"
        >
          <Plus size={16} /> Log Skill Entry
        </button>
      </div>

      {/* 3-Column Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 7 Capability Dimensions */}
        <div className="zn-app-card p-6 space-y-5">
          <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#111735] dark:text-white">
            Capability Dimensions
          </h2>
          <div className="space-y-4">
            {[
              { label: 'Speed', val: speed, desc: 'Execution speed and agility' },
              { label: 'Quality', val: quality, desc: 'Fidelity of generated artifacts' },
              { label: 'Consistency', val: consistency, desc: 'Daily execution stability' },
              { label: 'Depth', val: depth, desc: 'Comprehensive domain knowledge' },
              { label: 'Retention', val: retention, desc: 'Information recall speed and precision' },
              { label: 'Application', val: application, desc: 'Pragmatic capability deployment' },
              { label: 'Confidence', val: confidence, desc: 'Self-assured decision capability' },
            ].map((d) => (
              <div key={d.label} className="space-y-1.5">
                <div className="flex justify-between items-baseline text-xs font-bold text-[#111735] dark:text-white">
                  <span>{d.label}</span>
                  <span className="text-[#6C3BFF] dark:text-[#00DDF1]">{d.val}/10</span>
                </div>
                <div className="w-full h-2.5 bg-[#EDF1FF] dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#6C3BFF] to-[#00DDF1] rounded-full transition-all duration-300"
                    style={{ width: `${d.val * 10}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#47516D] dark:text-[#B9C4DE]">{d.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 7-Point Skill Radar */}
        <div className="zn-app-card p-6 flex flex-col items-center justify-between min-h-[340px]">
          <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#111735] dark:text-white self-start">
            Skill Radar
          </h2>

          <div className="w-64 h-64 sm:w-72 sm:h-72 relative my-auto">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <polygon
                points={getGridPoints(10)}
                fill="none"
                className="stroke-[#6C3BFF]/25 dark:stroke-white/15"
                strokeWidth="0.6"
              />
              <polygon
                points={getGridPoints(7.5)}
                fill="none"
                className="stroke-[#6C3BFF]/20 dark:stroke-white/10"
                strokeWidth="0.5"
              />
              <polygon
                points={getGridPoints(5)}
                fill="none"
                className="stroke-[#6C3BFF]/15 dark:stroke-white/10"
                strokeWidth="0.5"
              />
              <polygon
                points={getGridPoints(2.5)}
                fill="none"
                className="stroke-[#6C3BFF]/10 dark:stroke-white/10"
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
                    className="stroke-[#6C3BFF]/20 dark:stroke-white/12"
                    strokeWidth="0.5"
                  />
                )
              })}

              <polygon
                points={polygonPoints}
                fill="rgba(108, 59, 255, 0.24)"
                stroke="#00DDF1"
                strokeWidth="1.6"
              />

              {[
                { val: speed, idx: 0 },
                { val: quality, idx: 1 },
                { val: consistency, idx: 2 },
                { val: depth, idx: 3 },
                { val: retention, idx: 4 },
                { val: application, idx: 5 },
                { val: confidence, idx: 6 },
              ].map((d) => {
                const pt = getPt(d.val, d.idx).split(',')
                return <circle key={d.idx} cx={pt[0]} cy={pt[1]} r="2.2" fill="#00DDF1" />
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
                    className="text-[4.8px] font-bold fill-[#47516D] dark:fill-[#B9C4DE] uppercase"
                  >
                    {d.label}
                  </text>
                )
              })}
            </svg>
          </div>
          <p className="text-[11px] text-[#47516D] dark:text-[#B9C4DE]">
            7-dimensional capability radar
          </p>
        </div>

        {/* Current Score Card */}
        <div className="zn-app-card-neon p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#111735] dark:text-white">
                Current Score
              </h2>
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6C3BFF] to-[#00DDF1] text-white flex items-center justify-center shadow-sm">
                <Award size={18} />
              </span>
            </div>

            <div className="flex items-baseline gap-2 pt-3">
              <span className="zn-app-heading text-5xl font-bold text-[#6C3BFF] dark:text-[#00DDF1]">
                {formattedScore}
              </span>
              <span className="text-base font-bold text-[#47516D] dark:text-[#B9C4DE]">/10</span>
            </div>

            <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
              Based on the average of your latest dimension parameters. Update regularly to benchmark progress.
            </p>
          </div>

          <div className="pt-4 mt-6 border-t border-[#6C3BFF]/15 dark:border-white/10 flex items-center justify-between text-xs font-semibold text-[#47516D] dark:text-[#B9C4DE]">
            <span>Status</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#00DDF1]/15 text-[#0099AD] dark:text-[#00DDF1] font-bold uppercase tracking-wider text-[11px]">
              <Sparkles size={11} /> Active
            </span>
          </div>
        </div>

        {/* Entry Logs History */}
        <div className="zn-app-card p-6 lg:col-span-3 space-y-4">
          <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#111735] dark:text-white flex items-center gap-2">
            <Calendar size={15} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
            Entry Logs History
          </h2>

          <div className="overflow-x-auto pt-1">
            <table className="w-full text-left text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE]">
              <thead>
                <tr className="border-b border-[#6C3BFF]/15 dark:border-white/10 text-[11px] uppercase font-bold">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Speed</th>
                  <th className="py-3 pr-4">Quality</th>
                  <th className="py-3 pr-4">Consistency</th>
                  <th className="py-3 pr-4">Score</th>
                  <th className="py-3 max-w-xs">Notes</th>
                </tr>
              </thead>
              <tbody>
                {entries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 text-center text-xs text-[#47516D] dark:text-[#B9C4DE] italic uppercase tracking-wider"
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
                          className="border-b border-[#6C3BFF]/10 dark:border-white/8 last:border-0 hover:bg-[#F7F8FF] dark:hover:bg-white/5 transition-colors"
                        >
                          <td className="py-3.5 pr-4 font-semibold text-[#111735] dark:text-white">
                            {new Date(entry.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 pr-4">{entry.speed}/10</td>
                          <td className="py-3.5 pr-4">{entry.quality}/10</td>
                          <td className="py-3.5 pr-4">{entry.consistency}/10</td>
                          <td className="py-3.5 pr-4 font-bold text-[#6C3BFF] dark:text-[#00DDF1]">
                            {entryScore}/10
                          </td>
                          <td className="py-3.5 max-w-xs truncate text-[#111735]/80 dark:text-white/80">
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
      <Modal open={logOpen} onClose={() => setLogOpen(false)} title="Log Skill Entry">
        <form onSubmit={handleLogSubmit} className="space-y-4">
          {[
            { label: 'Speed', val: speed, setVal: setSpeed },
            { label: 'Quality', val: quality, setVal: setQuality },
            { label: 'Consistency', val: consistency, setVal: setConsistency },
            { label: 'Depth', val: depth, setVal: setDepth },
            { label: 'Retention', val: retention, setVal: setRetention },
            { label: 'Application', val: application, setVal: setApplication },
            { label: 'Confidence', val: confidence, setVal: setConfidence },
          ].map((slider) => (
            <div key={slider.label} className="space-y-1.5">
              <div className="flex justify-between items-baseline text-xs font-bold text-[#111735] dark:text-white">
                <span>{slider.label} Parameter</span>
                <span className="text-[#6C3BFF] dark:text-[#00DDF1]">{slider.val}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={slider.val}
                onChange={(e) => slider.setVal(Number(e.target.value))}
                className="w-full accent-[#6C3BFF] dark:accent-[#00DDF1] cursor-pointer"
              />
            </div>
          ))}

          <div className="space-y-1.5 pt-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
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

          <div className="flex justify-end gap-3 pt-4 border-t border-[#6C3BFF]/10 dark:border-white/10">
            <button
              type="button"
              onClick={() => setLogOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#6C3BFF]/20 dark:border-white/15 text-[#111735] dark:text-white text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={logMutation.isPending}
              className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
            >
              {logMutation.isPending ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
