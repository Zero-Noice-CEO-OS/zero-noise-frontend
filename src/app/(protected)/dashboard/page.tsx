'use client'

import WorkspaceScoreChart from '@/components/WorkspaceScoreChart'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Timer,
  Target,
  Brain,
  Plus,
  Play,
  Calendar,
  Zap,
  MessageSquare,
  TrendingUp,
  CheckCircle2,
  ChevronRight,
  Flame,
  Smile,
  Meh,
  Frown,
  Gauge,
} from 'lucide-react'
import Modal from '@/components/Modal'
import WorkspaceBars from '@/components/WorkspaceBars'
import WorkspaceState from '@/components/WorkspaceState'
import { v2Service } from '@/services/v2-service'
import { useAuth } from '@/context/AuthContext'
import {
  useDashboardSummary,
  useDashboardToday,
  useDashboardWeek,
  useDashboardAnalytics,
} from '@/hooks/useDashboard'
import { useCreateActivityMutation, useActivitySummary } from '@/hooks/useActivities'
import ActivityCategoryFields from '@/components/ActivityCategoryFields'
import { VALUE_SCORE, type ActivityCategory } from '@/services/activity-service'
import { mainSkillOptions } from '@/services/skill-service'
import { compoundPercent, CompoundIndexChange, CompoundIndexTrend } from '@/components/CompoundIndexTrend'
import { useMorningCheckInMutation } from '@/hooks/useDailyLogs'
import { useSkills } from '@/hooks/useSkills'
import NoiseAlert from '@/components/NoiseAlert'
import AIInsightContent from '@/components/AIInsightContent'
import { useDashboardInsight } from '@/hooks/useAi'

export default function Dashboard() {
  const prefersReduced = useReducedMotion()
  const [activityModal, setActivityModal] = useState(false)
  const [actTitle, setActTitle] = useState('')
  const [actDescription, setActDescription] = useState('')
  const [actCategory, setActCategory] = useState<ActivityCategory | ''>('')
  const [actDuration, setActDuration] = useState(45)
  const [actValueScore, setActValueScore] = useState<number>(VALUE_SCORE.default)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const createActivityMutation = useCreateActivityMutation()
  const { user } = useAuth()
  const [avatar, setAvatar] = useState<string | null>(null)

  // Morning Check-in States
  const [morningModal, setMorningModal] = useState(false)
  const [morningEnergy, setMorningEnergy] = useState<number>(7)
  const [p1, setP1] = useState('')
  const [p2, setP2] = useState('')
  const [p3, setP3] = useState('')
  const [mainSkill, setMainSkill] = useState('')
  const [risks, setRisks] = useState('')
  const [morningSuccess, setMorningSuccess] = useState(false)

  const morningMutation = useMorningCheckInMutation()
  const { data: skillsData } = useSkills()
  const mainSkillChoices = mainSkillOptions(Array.isArray(skillsData?.data) ? skillsData.data : [])

  useEffect(() => {
    if (typeof window !== 'undefined' && user) {
      setAvatar(localStorage.getItem(`avatar_${user.id}`))
    }
  }, [user])

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!actTitle.trim()) return
    try {
      await createActivityMutation.mutateAsync({
        title: actTitle,
        description: actDescription,
        category: actCategory || undefined,
        durationMinutes: Number(actDuration),
        valueScore: Number(actValueScore),
      })
      setSaveSuccess(true)
      setTimeout(() => {
        setActivityModal(false)
        setSaveSuccess(false)
        setActTitle('')
        setActDescription('')
        setActCategory('')
      }, 1000)
    } catch (err) {
      console.error(err)
    }
  }

  const handleMorningSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const topPriorities = [p1, p2, p3].filter((p) => p.trim() !== '')
    try {
      const offset = new Date().getTimezoneOffset()
      const localDate = new Date(new Date().getTime() - offset * 60 * 1000)
      const dateStr = localDate.toISOString().split('T')[0]

      await morningMutation.mutateAsync({
        date: dateStr,
        energy: morningEnergy,
        topPriorities,
        mainSkill,
        risks: risks || undefined,
      })
      setMorningSuccess(true)
      setTimeout(() => {
        setMorningModal(false)
        setMorningSuccess(false)
        setP1('')
        setP2('')
        setP3('')
        setMainSkill('')
        setRisks('')
      }, 1000)
    } catch (err) {
      console.error(err)
    }
  }

  // Queries
  const summaryQuery = useDashboardSummary()
  const todayOverviewQuery = useDashboardToday()
  const insightQuery = useDashboardInsight()
  const weekOverviewQuery = useDashboardWeek()
  const analyticsQuery = useDashboardAnalytics()
  const activitySummaryQuery = useActivitySummary()

  const todayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
    },
  }

  const cardVariants = {
    hidden: prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
    },
  }

  const formatMinutes = (minutes: number) => {
    if (!minutes) return '0h 0m'
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return `${h}h ${m}m`
  }

  const isLoading =
    summaryQuery.isLoading ||
    todayOverviewQuery.isLoading ||
    weekOverviewQuery.isLoading ||
    analyticsQuery.isLoading ||
    activitySummaryQuery.isLoading

  if (isLoading) {
    return (
      <div className="space-y-6 pb-16" aria-busy="true">
        <p role="status" className="sr-only">Loading dashboard…</p>
        <div className="zn-app-card p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2.5">
            <div className="h-3 w-36 bg-[#2563d9]/15 rounded animate-pulse" />
            <div className="h-8 w-64 bg-[#2563d9]/15 rounded animate-pulse" />
          </div>
          <div className="flex gap-3">
            <div className="h-10 w-32 bg-[#2563d9]/15 rounded-xl animate-pulse" />
            <div className="h-10 w-36 bg-[#2563d9]/15 rounded-xl animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-52 zn-app-card p-5 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-[380px] zn-app-card p-6 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (summaryQuery.isError && !summaryQuery.data) {
    return (
      <WorkspaceState kind="error" action={
        <button type="button" className="zn-app-btn-secondary min-h-10 px-4 text-sm" onClick={() => void summaryQuery.refetch()}>Try again</button>
      }>
        Could not load the dashboard.
      </WorkspaceState>
    )
  }

  const summary = summaryQuery.data
  const todayOverview = todayOverviewQuery.data
  const morningCheckIn = todayOverview?.morningCheckIn
  const analytics = analyticsQuery.data
  const activeSkills = analytics?.skillDistribution ?? []
  const radarSkills = activeSkills
    .filter(({ entryCount }) => entryCount > 0)
    .sort((a, b) => b.currentScore - a.currentScore || a.name.localeCompare(b.name))
    .slice(0, 5)
  const hasRadarScores = radarSkills.some(({ currentScore }) => currentScore > 0)
  const radarAxisCount = Math.max(3, radarSkills.length)
  const radarPoint = (score: number, index: number) => {
    const angle = (index / radarAxisCount) * 2 * Math.PI - Math.PI / 2
    const radius = 4 * score
    return { x: 50 + radius * Math.cos(angle), y: 50 + radius * Math.sin(angle) }
  }
  const radarGrid = (score: number) =>
    Array.from({ length: radarAxisCount }, (_, index) => radarPoint(score, index))

  const ceoScore = summary?.currentCeoScore ?? 0
  // Same value the Reviews page and AI Coach use: today's Morning Check-in energy, or null before it
  const energy = summary?.energy ?? null
  const topPriority = summary?.topPriorities?.[0] || 'No top priorities set for today.'
  const currentStreak = summary?.currentStreak ?? 0
  const currentCapability = summary?.currentCapability ?? 0

  const deepWorkMinutes = todayOverview?.deepWorkSummary?.totalMinutes ?? 0
  const deepWorkTarget = 180
  const deepWorkPercent = Math.min(100, Math.round((deepWorkMinutes / deepWorkTarget) * 100))

  const greetingText = (() => {
    const hours = new Date().getHours()
    if (hours >= 6 && hours < 12) return 'Good Morning'
    if (hours >= 12 && hours < 16) return 'Good Afternoon'
    if (hours >= 16 && hours < 22) return 'Good Evening'
    return 'Good Night'
  })()

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'ZN'

  const deepWorkTotal =
    (todayOverview?.deepWorkSummary?.totalMinutes ?? 0) +
    (todayOverview?.activitiesSummary?.totalMinutes ?? 0)
  const dwMinutes = todayOverview?.deepWorkSummary?.totalMinutes ?? 0
  const actMinutes = todayOverview?.activitiesSummary?.totalMinutes ?? 0
  const dwPct = deepWorkTotal > 0 ? Math.round((dwMinutes / deepWorkTotal) * 100) : 0
  const actPct = deepWorkTotal > 0 ? Math.round((actMinutes / deepWorkTotal) * 100) : 0

  return (
    <div className="zn-dashboard">
      {/* Noise Alert Banner */}
      <NoiseAlert data={activitySummaryQuery.data?.noiseAlerts} />

      {/* Welcome Header Banner */}
      <div className="zn-dashboard-welcome">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-gradient-to-br from-[#2563d9]/15 to-[#36d7ff]/15 blur-3xl"
        />

        <div className="flex items-center gap-4 relative z-10">
          {avatar ? (
            <img
              src={avatar}
              alt={user?.name || 'Profile'}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-[#2563d9]/30 dark:border-[#36d7ff]/35 shrink-0"
            />
          ) : (
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#2563d9]/18 to-[#36d7ff]/18 flex items-center justify-center font-bold text-[#2563d9] dark:text-[#36d7ff] border border-[#2563d9]/25 dark:border-[#36d7ff]/30 text-sm sm:text-base shrink-0">
              {userInitials}
            </div>
          )}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2563d9] dark:text-[#36d7ff]">
              {todayDate}
            </p>
            <h1
              className="zn-app-heading zn-dashboard-greeting"
            >
              {greetingText}, <span>{user?.name?.split(' ')[0]}!</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
              Focus on what matters. Execute with clarity.
            </p>
          </div>
        </div>

        <div className="zn-dashboard-actions flex flex-wrap items-center gap-3 relative z-10">
          <button
            type="button"
            onClick={() => setActivityModal(true)}
            className="zn-app-btn-secondary px-4 py-2.5 text-sm font-semibold flex items-center gap-1.5"
          >
            <Plus size={16} /> Add Activity
          </button>
          <Link
            href="/deep-work"
            className="px-5 py-2.5 zn-app-btn-primary text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-md"
          >
            <Play size={15} /> Start Deep Work
          </Link>
        </div>
      </div>

      {/* Performance metrics */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="zn-dashboard-kpis"
      >
        {/* 1. CEO Score */}
        <motion.div
          variants={cardVariants}
          className="zn-app-card zn-dashboard-kpi"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold text-[#425b76] dark:text-[#b5c9e2] flex items-center gap-1.5">
              <Gauge size={15} className="text-[#2563d9] dark:text-[#36d7ff]" />
              CEO Score
            </span>
            <span className="text-[11px] font-bold text-[#087b94] dark:text-[#36d7ff] flex items-center gap-1 bg-[#36d7ff]/12 px-2 py-0.5 rounded-full">
              <TrendingUp size={11} /> Active
            </span>
          </div>

          <div className="flex items-center justify-center my-2 relative">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r="38"
                className="stroke-[#e7eff9] dark:stroke-white/10"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="48"
                cy="48"
                r="38"
                stroke="url(#ceoScoreGrad)"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 38}`}
                strokeDashoffset={`${2 * Math.PI * 38 * (1 - ceoScore / 100)}`}
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="ceoScoreGrad" x1="0" y1="0" x2="96" y2="96">
                  <stop offset="0%" stopColor="#2563d9" />
                  <stop offset="100%" stopColor="#36d7ff" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute text-center">
              <span className="zn-app-heading text-2xl font-bold text-[#12233b] dark:text-white">
                {ceoScore}
              </span>
              <span className="text-[10px] text-[#425b76] dark:text-[#b5c9e2] block -mt-1">
                /100
              </span>
            </div>
          </div>

          <p className="text-[11px] text-center text-[#425b76] dark:text-[#b5c9e2] font-medium">
            Calculated daily
          </p>
        </motion.div>

        {/* 2. Deep Work Today */}
        <motion.div
          variants={cardVariants}
          className="zn-app-card zn-dashboard-kpi"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold text-[#425b76] dark:text-[#b5c9e2] flex items-center gap-1.5">
              <Timer size={15} className="text-[#087b94] dark:text-[#36d7ff]" />
              Deep Work Today
            </span>
            <span className="text-[10px] font-bold text-[#2563d9] dark:text-[#36d7ff] bg-[#2563d9]/10 dark:bg-[#36d7ff]/12 px-2 py-0.5 rounded-full">
              {deepWorkPercent}% On Track
            </span>
          </div>

          <div>
            <h3 className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#12233b] dark:text-white">
              {formatMinutes(deepWorkMinutes)}
            </h3>
            <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
              / 3h Daily Goal
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="h-2 bg-[#e7eff9] dark:bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#2563d9] to-[#36d7ff] rounded-full transition-all duration-500"
                style={{ width: `${deepWorkPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-[#425b76] dark:text-[#b5c9e2] font-medium">
              {deepWorkMinutes >= deepWorkTarget
                ? 'Goal achieved!'
                : `${deepWorkTarget - deepWorkMinutes} min remaining`}
            </p>
          </div>
        </motion.div>

        {/* 3. Energy Level */}
        <motion.div
          variants={cardVariants}
          className="zn-app-card zn-dashboard-kpi"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold text-[#425b76] dark:text-[#b5c9e2] flex items-center gap-1.5">
              <Zap size={15} className="text-[#72a7ff]" />
              Energy Level
            </span>
            <span className="text-[10px] font-bold text-[#2563d9] dark:text-[#36d7ff] bg-[#2563d9]/10 dark:bg-[#36d7ff]/12 px-2.5 py-0.5 rounded-full">
              {energy === null ? 'Not logged' : energy >= 7 ? 'Good' : energy >= 4 ? 'Moderate' : 'Low'}
            </span>
          </div>

          <div>
            <h3 className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#12233b] dark:text-white">
              {energy ?? '—'}{' '}
              <span className="text-sm font-semibold text-[#425b76] dark:text-[#b5c9e2]">
                /10
              </span>
            </h3>
            <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
              {energy === null ? 'Complete the Morning Check-in to log it' : 'Logged at morning check-in'}
            </p>
          </div>

          <div className="zn-dashboard-energy" aria-hidden="true">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((dot) => (
              <span
                key={dot}
                style={{ height: `${20 + dot * 8}%` }}
                className={`h-2.5 flex-1 rounded-full transition-all duration-300 ${
                  energy !== null && dot <= energy
                    ? 'bg-gradient-to-r from-[#2563d9] to-[#36d7ff]'
                    : 'bg-[#e7eff9] dark:bg-white/10'
                }`}
              />
            ))}
          </div>
        </motion.div>

        {/* 4. Top Priority */}
        <motion.div
          variants={cardVariants}
          className="zn-app-card zn-dashboard-kpi"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold text-[#425b76] dark:text-[#b5c9e2] flex items-center gap-1.5">
              <Target size={15} className="text-[#4f7cff]" />
              Top Priority
            </span>
            <strong className="shrink-0 whitespace-nowrap text-[10px] font-bold text-[#2563d9] dark:text-[#36d7ff] bg-[#2563d9]/10 dark:bg-white/8 px-2 py-0.5 rounded-full">
              Active
            </strong>
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[#12233b] dark:text-white line-clamp-3 leading-snug">
              {topPriority}
            </h3>
            <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">Today&apos;s goal</p>
          </div>

          <div className="h-2 bg-[#e7eff9] dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#2563d9] to-[#36d7ff] rounded-full transition-all duration-500"
              style={{
                width: topPriority !== 'No top priorities set for today.' ? '100%' : '0%',
              }}
            />
          </div>
        </motion.div>

        {/* 5. Capability Score / Focus Streak */}
        <motion.div
          variants={cardVariants}
          className="zn-app-card zn-dashboard-kpi"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold text-[#425b76] dark:text-[#b5c9e2] flex items-center gap-1.5">
              <Flame size={15} className="text-[#2563d9] dark:text-[#36d7ff]" />
              Capability Score
            </span>
            <span className="text-[10px] font-bold text-[#087b94] dark:text-[#36d7ff] bg-[#36d7ff]/12 px-2.5 py-0.5 rounded-full">
              {summary ? currentCapability : '—'}/10
            </span>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2]">
              Focus Streak
            </p>
            <h3 className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#2563d9] dark:text-[#36d7ff] mt-1">
              {currentStreak} Days
            </h3>
          </div>

          <div className="h-2 bg-[#e7eff9] dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#2563d9] to-[#36d7ff] rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, currentStreak * 10)}%` }}
            />
          </div>
        </motion.div>

      </motion.div>

      <motion.div variants={containerVariants} initial="hidden" animate="show" className="zn-dashboard-main-deck">
        {/* Today's Plan */}
        <motion.div
          variants={cardVariants}
          className="zn-app-card zn-dashboard-panel zn-deck-plan"
        >
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="zn-app-heading text-base font-bold text-[#12233b] dark:text-white flex items-center gap-2">
                <Calendar size={17} className="text-[#2563d9] dark:text-[#36d7ff]" />
                Today&apos;s Plan
              </h2>
              <span className="text-[11px] font-semibold text-[#425b76] dark:text-[#b5c9e2] bg-[#e7eff9] dark:bg-white/8 px-2.5 py-1 rounded-full">
                Scheduled
              </span>
            </div>

            <div className="space-y-4">
              {morningCheckIn ? (
                <div className="space-y-4">
                  <div className="flex gap-3 items-start">
                    <span className="text-[11px] font-bold text-[#2563d9] dark:text-[#36d7ff] w-16 shrink-0 mt-0.5">
                      Morning
                    </span>
                    <div className="min-w-0 flex-1 pl-3 border-l-2 border-[#2563d9]/30 dark:border-[#36d7ff]/30">
                      <p className="text-sm font-bold text-[#12233b] dark:text-white">
                        Morning Check-in
                      </p>
                      <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-3 text-sm">
                        <div>
                          <dt className="text-xs text-[#425b76] dark:text-[#b5c9e2]">Energy</dt>
                          <dd className="font-semibold text-[#12233b] dark:text-white">{morningCheckIn.energy}/10</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#425b76] dark:text-[#b5c9e2]">Main Skill</dt>
                          <dd className="font-semibold text-[#12233b] dark:text-white [overflow-wrap:anywhere]">
                            {morningCheckIn.mainSkill?.trim() || 'None selected'}
                          </dd>
                        </div>
                        <div className="col-span-2">
                          <dt className="text-xs text-[#425b76] dark:text-[#b5c9e2]">Identified Risks / Distractions</dt>
                          <dd className="whitespace-pre-wrap text-[#12233b] dark:text-white [overflow-wrap:anywhere]">
                            {morningCheckIn.risks?.trim() || 'None recorded'}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                  {Array.isArray(morningCheckIn.topPriorities) &&
                    morningCheckIn.topPriorities.map((priority: string, idx: number) => (
                      <div key={idx} className="flex gap-3 items-start">
                        <span className="text-[11px] font-bold text-[#425b76] dark:text-[#b5c9e2] w-16 shrink-0 mt-0.5">
                          Priority #{idx + 1}
                        </span>
                        <div className="flex-1 pl-3 border-l-2 border-[#36d7ff]/35">
                          <p className="text-sm font-semibold text-[#12233b] dark:text-white">
                            {priority}
                          </p>
                          <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
                            Execution Target
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="py-10 text-center space-y-4">
                  <p className="text-sm text-[#425b76] dark:text-[#b5c9e2] font-medium">
                    Morning check-in is pending.
                  </p>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const { today } = await v2Service.wearables()
                        if (today) setMorningEnergy(today.energy)
                      } catch {
                        // The check-in remains available without wearable data.
                      }
                      setMorningModal(true)
                    }}
                    className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold shadow-md"
                  >
                    Complete Check-in
                  </button>
                </div>
              )}
            </div>
          </div>

          <Link
            href="/activities"
            className="text-xs font-bold text-[#2563d9] dark:text-[#36d7ff] hover:underline inline-flex items-center gap-1 pt-4 border-t border-[#2563d9]/10 dark:border-white/10"
          >
            View Full Schedule <ChevronRight size={14} />
          </Link>
        </motion.div>

        {/* Time Allocation */}
        <motion.div
          variants={cardVariants}
          className="zn-app-card zn-dashboard-panel zn-deck-time"
        >
          <div>
            <h2 className="zn-app-heading text-base font-bold text-[#12233b] dark:text-white mb-6">
              Time Allocation
            </h2>

            {/* Donut + Legend */}
            <div className="flex items-center justify-center mb-6">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    className="stroke-[#e7eff9] dark:stroke-white/10"
                    strokeWidth="12"
                    fill="none"
                  />
                  {dwPct > 0 && (
                    <circle
                      cx="50"
                      cy="50"
                      r="38"
                      stroke="#2563d9"
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 38}`}
                      strokeDashoffset={`${2 * Math.PI * 38 * (1 - dwPct / 100)}`}
                      strokeLinecap="round"
                    />
                  )}
                </svg>
                <div className="absolute text-center">
                  <span className="zn-app-heading text-lg font-bold text-[#12233b] dark:text-white">
                    {formatMinutes(deepWorkTotal)}
                  </span>
                  <span className="block text-[10px] text-[#425b76] dark:text-[#b5c9e2]">
                    Total Today
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {[
                {
                  label: 'Deep Work',
                  minutes: dwMinutes,
                  percent: dwPct,
                  color: 'bg-[#2563d9]',
                },
                {
                  label: 'Other Activities',
                  minutes: actMinutes,
                  percent: actPct,
                  color: 'bg-[#36d7ff]',
                },
              ].map((leg) => (
                <div key={leg.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${leg.color}`} />
                      <span className="text-[#425b76] dark:text-[#b5c9e2]">{leg.label}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#12233b] dark:text-white">
                      <span>{formatMinutes(leg.minutes)}</span>
                      <span className="text-[#425b76] dark:text-[#b5c9e2] text-[11px]">
                        ({leg.percent}%)
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-[#e7eff9] dark:bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${leg.color} rounded-full transition-all duration-500`}
                      style={{ width: `${leg.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/activities"
            className="text-xs font-bold text-[#2563d9] dark:text-[#36d7ff] hover:underline inline-flex items-center gap-1 pt-4 border-t border-[#2563d9]/10 dark:border-white/10"
          >
            View Analytics <ChevronRight size={14} />
          </Link>
        </motion.div>

        {/* Capability Radar */}
        <motion.div
          variants={cardVariants}
          className="zn-app-card zn-dashboard-panel zn-deck-radar"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="zn-app-heading text-base font-bold text-[#12233b] dark:text-white">
                Capability Radar
              </h2>
              <span className="text-[11px] font-semibold text-[#2563d9] dark:text-[#36d7ff] bg-[#2563d9]/10 dark:bg-[#36d7ff]/12 px-2.5 py-1 rounded-full">
                Logged skills
              </span>
            </div>

            {hasRadarScores ? (
              <>
                <div className="h-48 flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-44 h-44" aria-hidden="true">
                    {[10, 7.5, 5, 2.5].map((score) => (
                      <polygon
                        key={score}
                        points={radarGrid(score).map(({ x, y }) => `${x},${y}`).join(' ')}
                        className="stroke-[#2563d9]/20 dark:stroke-white/10 fill-none"
                        strokeWidth="0.7"
                      />
                    ))}
                    {radarGrid(10).map(({ x, y }, index) => (
                      <line key={index} x1="50" y1="50" x2={x} y2={y}
                        className="stroke-[#2563d9]/20 dark:stroke-white/10" strokeWidth="0.6" />
                    ))}
                    {radarSkills.length >= 3 && (
                      <polygon
                        points={radarSkills.map(({ currentScore }, index) => {
                          const { x, y } = radarPoint(currentScore, index)
                          return `${x},${y}`
                        }).join(' ')}
                        stroke="#36d7ff"
                        fill="rgba(108, 59, 255, 0.22)"
                        strokeWidth="1.5"
                      />
                    )}
                    {radarSkills.map(({ name, currentScore }, index) => {
                      const point = radarPoint(currentScore, index)
                      const label = radarPoint(11.4, index)
                      return (
                        <g key={name}>
                          <circle cx={point.x} cy={point.y} r="2" fill="#36d7ff" />
                          <text x={label.x} y={label.y} textAnchor="middle" dominantBaseline="central"
                            className="text-[6px] font-bold fill-[#425b76] dark:fill-[#b5c9e2]">
                            {index + 1}
                          </text>
                        </g>
                      )
                    })}
                  </svg>
                </div>
                <ol aria-label="Top logged skill scores" className="list-decimal pl-5 text-xs text-[#425b76] dark:text-[#b5c9e2]">
                  {radarSkills.map(({ name, currentScore }) => (
                    <li key={name} className="break-words">{name} · {Math.round(currentScore * 10) / 10}/10</li>
                  ))}
                </ol>
              </>
            ) : (
              <div className="h-48 flex items-center justify-center text-center text-sm text-[#425b76] dark:text-[#b5c9e2]">
                {analyticsQuery.isPending ? 'Loading skill scores…' :
                  !analytics ? 'Skill scores are unavailable.' :
                  radarSkills.length ? 'All logged skills are at 0/10.' : 'Log a skill entry to see scores here.'}
              </div>
            )}

            <div className="space-y-2 pt-3 text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2]">
              <div className="flex justify-between">
                <span>Capability Score</span>
                <span className="text-[#12233b] dark:text-white font-bold">
                  {summary ? `${Math.round(currentCapability * 10) / 10}/10` : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Active skills tracking</span>
                <span className="text-[#12233b] dark:text-white font-bold">
                  {analytics ? `${activeSkills.length} skills` : '—'}
                </span>
              </div>
            </div>
          </div>

          <Link
            href="/skills"
            className="text-xs font-bold text-[#2563d9] dark:text-[#36d7ff] hover:underline inline-flex items-center gap-1 pt-4 border-t border-[#2563d9]/10 dark:border-white/10"
          >
            Audit Skills <ChevronRight size={14} />
          </Link>
        </motion.div>
        <motion.section variants={cardVariants} className="zn-app-card zn-dashboard-panel zn-performance-panel zn-deck-performance">
          <div className="zn-dashboard-module-title">
            <h2><TrendingUp size={17} aria-hidden="true" /> Performance Overview</h2>
            <span className="text-sm text-textSecondary">Last 7 recorded scores</span>
          </div>
          {analyticsQuery.isLoading ? <p role="status">Loading performance history…</p> :
            analyticsQuery.isError && !analytics ? <p role="alert">Performance history could not load.</p> :
            <WorkspaceScoreChart history={analytics?.ceoScoreTrend ?? []} />}
        </motion.section>
        <motion.div
          variants={cardVariants}
          className="zn-app-card-neon zn-dashboard-insight zn-dashboard-panel zn-deck-coach"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#2563d9] to-[#36d7ff] text-white shadow-md flex items-center justify-center shrink-0">
                <Brain size={20} />
              </span>
              <div>
                <h2 className="zn-app-heading text-base font-bold text-[#12233b] dark:text-white">
                  AI Coach Insight
                </h2>
                <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
                  Based on today&apos;s check-in, activities, deep work and goals
                </p>
              </div>
            </div>
            <AIInsightContent
              insight={insightQuery.data}
              loading={insightQuery.isLoading}
              error={insightQuery.isError}
            />
          </div>
          <div className="zn-dashboard-coach-actions">
            <Link
              href="/coach"
              className="px-5 py-2.5 zn-app-btn-primary inline-flex items-center gap-2 text-xs sm:text-sm font-semibold shadow-md"
            >
              <MessageSquare size={15} /> Chat with Coach
            </Link>
          </div>
        </motion.div>

        <motion.div
          variants={cardVariants}
          className="zn-app-card zn-dashboard-panel zn-deck-reviews"
        >
          <div className="space-y-4">
            <h2 className="zn-app-heading text-base font-bold text-[#12233b] dark:text-white">
              Recent Reviews &amp; Logs
            </h2>
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between py-2.5 border-b border-[#2563d9]/10 dark:border-white/10">
                <div>
                  <p className="font-bold text-[#12233b] dark:text-white">Daily Reflection</p>
                  <p className="text-[#425b76] dark:text-[#b5c9e2] text-xs">
                    {summary?.latestReview
                      ? new Date(summary.latestReview.date).toLocaleDateString()
                      : 'Today'}
                  </p>
                </div>
                <span className="text-xs font-bold text-[#087b94] dark:text-[#36d7ff] flex items-center gap-1">
                  <CheckCircle2 size={14} />{' '}
                  {summary?.latestReview ? 'Logged' : 'Pending'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 border-b border-[#2563d9]/10 dark:border-white/10">
                <div>
                  <p className="font-bold text-[#12233b] dark:text-white">Active Goals</p>
                  <p className="text-[#425b76] dark:text-[#b5c9e2] text-xs">Current Target</p>
                </div>
                <span className="text-xs font-bold text-[#087b94] dark:text-[#36d7ff] flex items-center gap-1">
                  <CheckCircle2 size={14} /> {summary?.currentGoalsCount || 0} active
                </span>
              </div>
            </div>
          </div>

          <Link
            href="/reviews"
            className="text-xs font-bold text-[#2563d9] dark:text-[#36d7ff] hover:underline inline-flex items-center gap-1 pt-4"
          >
            View All Reviews <ChevronRight size={14} />
          </Link>
        </motion.div>
      </motion.div>

      <motion.div variants={containerVariants} initial="hidden" animate="show" className="zn-dashboard-outcomes">
        <motion.section variants={cardVariants} className="zn-app-card zn-dashboard-panel">
          <div className="zn-dashboard-module-title">
            <h2><Calendar size={17} /> Activity Overview</h2>
            <Link href="/activities/history" className="zn-workspace-text-action">View History <ChevronRight size={13} /></Link>
          </div>
          {activitySummaryQuery.data?.weeklyHistory?.length
            ? <WorkspaceBars label="Weekly activity minutes" bars={activitySummaryQuery.data.weeklyHistory.map((day) => ({
              key: day.dateStr, label: day.day, value: day.minutes, future: day.isFuture,
              description: day.isFuture ? 'Future day' : formatMinutes(day.minutes),
            }))} />
            : <p role="status">No activity history to display.</p>}
        </motion.section>
        <motion.section variants={cardVariants} className="zn-app-card zn-dashboard-panel">
          <div className="zn-dashboard-module-title">
            <h2><Target size={17} /> Goals</h2>
            <Link href="/goals" className="zn-workspace-text-action">View All <ChevronRight size={13} /></Link>
          </div>
          {analyticsQuery.isError && !analytics ? <p role="alert">Goal progress could not be loaded.</p> : analytics?.goalTrend?.length ? (
            <ul className="zn-dashboard-goal-list">
              {analytics.goalTrend.slice(0, 3).map(({ title, progress }, index) => (
                <li key={`${title}-${index}`}>
                  <div><span>{title}</span><strong>{progress}%</strong></div>
                  <progress max={100} value={progress} aria-label={title} />
                </li>
              ))}
            </ul>
          ) : <p role="status">No active goals to display.</p>}
        </motion.section>
        <motion.section variants={cardVariants} className="zn-app-card zn-dashboard-panel">
          <div className="zn-dashboard-module-title">
            <h2><Zap size={17} /> Deep Work Progress</h2>
            <Link href="/deep-work/history" className="zn-workspace-text-action">View History <ChevronRight size={13} /></Link>
          </div>
          {weekOverviewQuery.data && <strong className="zn-dashboard-total">{formatMinutes(weekOverviewQuery.data.weeklyFocusTime)}</strong>}
          {analytics?.deepWorkTrend?.length
            ? <WorkspaceBars label="Deep work minutes by date" bars={analytics.deepWorkTrend.map(({ date, minutes }) => ({
              key: date, label: new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' }),
              detail: date, value: minutes, description: formatMinutes(minutes),
            }))} />
            : <p role="status">No deep work history to display.</p>}
        </motion.section>
        {/* 6. Compound Index (7-Day Rolling Improvement) */}
        <motion.div
          variants={cardVariants}
          className="zn-app-card zn-dashboard-panel zn-deck-compound"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold text-[#425b76] dark:text-[#b5c9e2] flex items-center gap-1.5">
              <TrendingUp size={15} className="text-[#087b94] dark:text-[#36d7ff]" />
              Compound Index
            </span>
            {summary?.compoundIndex && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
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

          <div>
            <p className="text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2]">
              7-Day Rolling Improvement
            </p>
            <h3
              className={`zn-app-heading text-2xl sm:text-3xl font-bold mt-1 ${
                summary?.compoundIndex?.compoundingStatus === 'Compounding'
                  ? 'text-[#087b94] dark:text-[#36d7ff]'
                  : summary?.compoundIndex?.compoundingStatus === 'Regressing'
                  ? 'text-red-500'
                  : 'text-[#2563d9] dark:text-[#36d7ff]'
              }`}
            >
              {compoundPercent(summary?.compoundIndex)}
            </h3>
          </div>

          {summary?.compoundIndex && (
            <div className="mt-1 text-xs text-[#425b76] dark:text-[#b5c9e2]">
              <CompoundIndexChange index={summary.compoundIndex} />
            </div>
          )}
          {summary?.compoundIndex?.hasCurrentEntries && (
            <div className="h-10 w-full mt-1">
              <CompoundIndexTrend data={summary.compoundIndex.dailyBreakdown} />
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Add Activity Modal */}
      <Modal open={activityModal} onClose={() => setActivityModal(false)} title="Add Activity">
        {saveSuccess ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#36d7ff]/15 text-[#36d7ff] flex items-center justify-center mx-auto">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="text-sm font-bold text-[#12233b] dark:text-white">
              Activity Logged Successfully!
            </h3>
            <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
              Your metrics are refreshing in the background...
            </p>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={handleSaveActivity}>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                Title
              </label>
              <input
                required
                value={actTitle}
                onChange={(e) => setActTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                placeholder="Activity name"
              />
            </div>
            <ActivityCategoryFields
              title={actTitle}
              description={actDescription}
              setDescription={setActDescription}
              category={actCategory}
              setCategory={setActCategory}
              automatic={activityModal}
            />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                  Duration (min)
                </label>
                <input
                  required
                  type="number"
                  value={actDuration}
                  onChange={(e) => setActDuration(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                  placeholder="60"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                  Value Score ({VALUE_SCORE.min}-{VALUE_SCORE.max})
                </label>
                <input
                  required
                  type="number"
                  value={actValueScore}
                  onChange={(e) => setActValueScore(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                  placeholder={String(VALUE_SCORE.default)}
                  min={VALUE_SCORE.min}
                  max={VALUE_SCORE.max}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-[#2563d9]/10 dark:border-white/10 mt-6">
              <button
                type="button"
                onClick={() => setActivityModal(false)}
                className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createActivityMutation.isPending}
                className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
              >
                {createActivityMutation.isPending ? 'Saving...' : 'Save Activity'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Morning Check-in Modal */}
      <Modal open={morningModal} onClose={() => setMorningModal(false)} title="Morning Check-in">
        {morningSuccess ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#36d7ff]/15 border border-[#36d7ff]/30 flex items-center justify-center text-[#36d7ff] text-lg mx-auto">
              ✓
            </div>
            <h3 className="text-sm font-bold text-[#12233b] dark:text-white">
              Morning Check-in Saved!
            </h3>
            <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
              Your daily intentions are locked in. Execute with clarity.
            </p>
          </div>
        ) : (
          <form onSubmit={handleMorningSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                State of mind / Energy Level ({morningEnergy}/10)
              </label>
              <div className="flex gap-2">
                {[
                  {
                    val: 9,
                    icon: Smile,
                    label: 'Optimal (9)',
                    color: 'text-[#36d7ff] bg-[#36d7ff]/12 border-[#36d7ff]/40',
                  },
                  {
                    val: 7,
                    icon: Meh,
                    label: 'Steady (7)',
                    color: 'text-[#2563d9] bg-[#2563d9]/12 border-[#2563d9]/40',
                  },
                  {
                    val: 4,
                    icon: Frown,
                    label: 'Drained (4)',
                    color: 'text-red-500 bg-red-500/12 border-red-500/40',
                  },
                ].map((m) => (
                  <button
                    type="button"
                    key={m.val}
                    onClick={() => setMorningEnergy(m.val)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                      morningEnergy === m.val
                        ? `${m.color} ring-2 ring-[#2563d9]/20`
                        : 'bg-white dark:bg-[#071120]/60 text-[#425b76] dark:text-[#b5c9e2] border-[#2563d9]/15 dark:border-white/10'
                    }`}
                  >
                    <m.icon size={15} />
                    {m.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                Top priorities for today (1 - 3 objectives)
              </label>
              <input
                required
                value={p1}
                onChange={(e) => setP1(e.target.value)}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                placeholder="Priority 1 (Required)"
              />
              <input
                value={p2}
                onChange={(e) => setP2(e.target.value)}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                placeholder="Priority 2 (Optional)"
              />
              <input
                value={p3}
                onChange={(e) => setP3(e.target.value)}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                placeholder="Priority 3 (Optional)"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label htmlFor="morning-main-skill" className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                  Main Skill
                </label>
                <select
                  id="morning-main-skill"
                  required
                  value={mainSkill}
                  onChange={(e) => setMainSkill(e.target.value)}
                  className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                >
                  <option value="" disabled>
                    Select today&apos;s main skill
                  </option>
                  {mainSkillChoices.own.length > 0 && (
                    <optgroup label="Your skills">
                      {mainSkillChoices.own.map((name) => (
                        <option key={`own-${name}`} value={name}>
                          {name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="Core executive skills">
                    {mainSkillChoices.core.map((name) => (
                      <option key={`core-${name}`} value={name}>
                        {name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="morning-risks" className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                  Identified Risks / Distractions
                </label>
                <input
                  id="morning-risks"
                  value={risks}
                  onChange={(e) => setRisks(e.target.value)}
                  className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                  placeholder="e.g. blockers, meeting fatigue"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#2563d9]/10 dark:border-white/10 mt-6">
              <button
                type="button"
                onClick={() => setMorningModal(false)}
                className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={morningMutation.isPending}
                className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
              >
                {morningMutation.isPending ? 'Saving...' : 'Submit Intentions'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
