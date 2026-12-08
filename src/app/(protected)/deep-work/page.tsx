'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
  Play,
  Pause,
  Square,
  Award,
  Flame,
  Hourglass,
  Expand,
  Shrink,
  AlertCircle,
  Brain,
  Calendar,
  Target,
} from 'lucide-react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Modal from '@/components/Modal'
import {
  useActiveSession,
  useDeepWorkAnalytics,
  useDeepWorkHistory,
  useStartDeepWorkMutation,
  usePauseDeepWorkMutation,
  useResumeDeepWorkMutation,
  useCompleteDeepWorkMutation,
  useLogInterruptionMutation,
} from '@/hooks/useDeepWork'
import { useGoals } from '@/hooks/useGoals'
import { deepWorkService } from '@/services/deep-work-service'

export default function DeepWork() {
  const prefersReduced = useReducedMotion()
  const [seconds, setSeconds] = useState(0)
  const [focusMode, setFocusMode] = useState(false)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const interval = useRef<NodeJS.Timeout | null>(null)

  // Start Session Configurations State
  const [plannedMins, setPlannedMins] = useState<number>(50)
  const [customDuration, setCustomDuration] = useState(false)
  const [selectedGoalId, setSelectedGoalId] = useState<string>('')
  const [startOutput, setStartOutput] = useState('')

  // Completion Form State
  const [outputNotes, setOutputNotes] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const [viewDayOpen, setViewDayOpen] = useState(false)
  const [loadingDaySessions, setLoadingDaySessions] = useState(false)
  const [selectedDayName, setSelectedDayName] = useState('')
  const [selectedDaySessions, setSelectedDaySessions] = useState<any[] | null>(null)

  // Queries & Mutations
  const activeSessionQuery = useActiveSession()
  const analyticsQuery = useDeepWorkAnalytics()
  const historyQuery = useDeepWorkHistory({ page: 1, limit: 10 })
  const goalsQuery = useGoals({ status: 'Active' })

  const startMutation = useStartDeepWorkMutation()
  const pauseMutation = usePauseDeepWorkMutation()
  const resumeMutation = useResumeDeepWorkMutation()
  const completeMutation = useCompleteDeepWorkMutation()
  const logInterruptionMutation = useLogInterruptionMutation()
  const activeSession = activeSessionQuery.data
  const running = activeSession?.status === 'ACTIVE'
  const interruptions = activeSession?.interruptions ?? 0
  const sessionActionPending = pauseMutation.isPending || resumeMutation.isPending ||
    logInterruptionMutation.isPending || completeMutation.isPending
  const savedHistory = historyQuery.data?.data ?? []
  const historySessions = activeSession
    ? [activeSession, ...savedHistory.filter((session) => session.id !== activeSession.id)].slice(0, 10)
    : savedHistory

  function elapsedSeconds(session: NonNullable<typeof activeSession>) {
    const start = Date.parse(session.startedAt)
    const until = session.status === 'PAUSED' && session.lastPausedAt ? Date.parse(session.lastPausedAt) : Date.now()
    const pausedMs = session.pausedDurationMs ?? session.pausedDurationMinutes * 60_000
    return Math.max(0, Math.floor((until - start - pausedMs) / 1000))
  }

  useEffect(() => {
    if (activeSession) {
      setSeconds(activeSession.plannedDurationMinutes * 60 - elapsedSeconds(activeSession))
    } else {
      setSeconds(plannedMins * 60)
    }
  }, [activeSession, plannedMins])

  // Timer Tick
  useEffect(() => {
    if (running) {
      interval.current = setInterval(() => {
        setSeconds((s) => s - 1)
      }, 1000)
    } else if (interval.current) {
      clearInterval(interval.current)
    }
    return () => {
      if (interval.current) clearInterval(interval.current)
    }
  }, [running])

  const formatTime = (s: number) => {
    const isNegative = s < 0
    const absSeconds = Math.abs(s)
    const h = Math.floor(absSeconds / 3600)
    const m = Math.floor((absSeconds % 3600) / 60)
    const sec = absSeconds % 60
    const formatted = `${h.toString().padStart(2, '0')}:${m
      .toString()
      .padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
    return isNegative ? `-${formatted}` : formatted
  }

  const getElapsedSeconds = () => activeSession ? elapsedSeconds(activeSession) : 0

  const handleStart = async () => {
    try {
      await startMutation.mutateAsync({
        plannedDurationMinutes: plannedMins,
        goalId: selectedGoalId || undefined,
        output: startOutput || undefined,
      })
    } catch (e) {
      console.error(e)
    }
  }

  const handlePause = async () => {
    if (activeSessionQuery.data) {
      try {
        await pauseMutation.mutateAsync({ id: activeSessionQuery.data.id })
      } catch (e) {
        console.error(e)
      }
    }
  }

  const handleResume = async () => {
    if (activeSessionQuery.data) {
      try {
        await resumeMutation.mutateAsync(activeSessionQuery.data.id)
      } catch (e) {
        console.error(e)
      }
    }
  }

  const handleStopClick = () => {
    setSummaryOpen(true)
  }

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (activeSessionQuery.data) {
      try {
        await completeMutation.mutateAsync({
          id: activeSessionQuery.data.id,
          data: {
            output: outputNotes || 'Completed deep focus block.',
          },
        })
        setSummaryOpen(false)
        setOutputNotes('')
      } catch (e) {
        console.error(e)
      }
    }
  }

  const handleLogInterruption = async () => {
    if (activeSessionQuery.data) {
      try {
        await logInterruptionMutation.mutateAsync(activeSessionQuery.data.id)
        setToastMessage('Interruption logged.')
        setTimeout(() => {
          setToastMessage(null)
        }, 3000)
      } catch (e) {
        console.error(e)
      }
    }
  }

  const handleDayClick = async (d: { dateStr?: string; day: string }) => {
    setSelectedDayName(d.dateStr || d.day)
    setLoadingDaySessions(true)
    setViewDayOpen(true)
    try {
      const today = new Date()
      const monthIndex = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ].indexOf((d.dateStr || '').split(' ')[1])
      const dayNum = Number((d.dateStr || '').split(' ')[0])
      const targetDate =
        isNaN(dayNum) || monthIndex === -1
          ? today
          : new Date(today.getFullYear(), monthIndex, dayNum)

      const fromStr = new Date(
        targetDate.getFullYear(),
        targetDate.getMonth(),
        targetDate.getDate()
      )
        .toISOString()
        .split('T')[0]
      const res = await deepWorkService.getHistory({ from: fromStr, to: fromStr, limit: 100 })
      setSelectedDaySessions((res.data || []).filter((s: { status: string }) => s.status === 'COMPLETED'))
    } catch (e) {
      console.error(e)
      setSelectedDaySessions([])
    } finally {
      setLoadingDaySessions(false)
    }
  }

  const plannedDurationVal = Number(activeSessionQuery.data?.plannedDurationMinutes || plannedMins)
  const targetSeconds =
    (isNaN(plannedDurationVal) || plannedDurationVal <= 0 ? 50 : plannedDurationVal) * 60
  const progressPercent = Math.min(Math.max(((targetSeconds - seconds) / targetSeconds) * 100, 0), 100)
  const strokeRadius = 96
  const circ = 2 * Math.PI * strokeRadius
  const strokeOffset = circ - ((isNaN(progressPercent) ? 0 : progressPercent) / 100) * circ

  const analytics = analyticsQuery.data
  const formatHours = (mins: number) => {
    const hrs = Math.floor(mins / 60)
    const rem = mins % 60
    return hrs > 0 ? `${hrs}h ${rem}m` : `${rem}m`
  }

  const isSessionActive = Boolean(activeSessionQuery.data)
  const sessionStatusLabel = !isSessionActive
    ? 'Ready to Focus'
    : activeSessionQuery.data?.status === 'PAUSED' || !running
      ? 'Session Paused'
      : 'Focus Session Running'

  const timerRing = (immersive = false) => (
    <div className="zn-focus-ring shrink-0">
      <div
        aria-hidden="true"
        className={`absolute inset-4 rounded-full blur-2xl ${
          immersive ? 'bg-[#2563d9]/25' : 'bg-[#2563d9]/14 dark:bg-[#36d7ff]/12'
        }`}
      />
      <svg className="w-full h-full -rotate-90 relative z-10" viewBox="0 0 224 224">
        <circle
          cx="112"
          cy="112"
          r={strokeRadius}
          className={'stroke-border'}
          strokeWidth="10"
          fill="none"
        />
        <circle
          cx="112"
          cy="112"
          r={strokeRadius}
          stroke={immersive ? "url(#dwTimerGradFocus)" : "url(#dwTimerGrad)"}
          strokeWidth="10"
          fill="none"
          strokeDasharray={`${circ}`}
          strokeDashoffset={`${strokeOffset}`}
          strokeLinecap="round"
          className="transition-all duration-300"
        />
        <defs>
          <linearGradient id={immersive ? "dwTimerGradFocus" : "dwTimerGrad"} x1="0" y1="0" x2="224" y2="224">
            <stop offset="0%" stopColor="#2563d9" />
            <stop offset="50%" stopColor="#4f7cff" />
            <stop offset="100%" stopColor="#36d7ff" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute z-20 text-center flex flex-col items-center">
        <span
          className={`zn-app-heading text-3xl sm:text-4xl font-bold font-mono tracking-tight ${
            'text-textPrimary'
          }`}
        >
          {formatTime(seconds)}
        </span>
        <span
          className={`text-[10px] uppercase tracking-widest font-bold mt-1.5 px-2.5 py-0.5 rounded-full ${
            immersive
              ? 'bg-primary/10 text-primary'
              : 'bg-[#2563d9]/10 dark:bg-[#36d7ff]/12 text-[#2563d9] dark:text-[#36d7ff]'
          }`}
        >
          {sessionStatusLabel}
        </span>
      </div>
    </div>
  )

  const sessionControls = (immersive = false) =>
    !isSessionActive ? (
      <div className="w-full space-y-4">
        <fieldset className="zn-focus-presets">
          <legend className="zn-app-heading font-bold">Session Presets</legend>
          <div>
            {[25, 50, 90, 120].map((minutes) => (
              <button key={minutes} type="button" aria-pressed={!customDuration && plannedMins === minutes}
                onClick={() => { setPlannedMins(minutes); setCustomDuration(false) }}>
                {minutes}m
              </button>
            ))}
            <button type="button" aria-pressed={customDuration} onClick={() => setCustomDuration(true)}>Custom</button>
          </div>
          {customDuration && <label className="flex flex-wrap items-center gap-2 text-sm">
            Duration in minutes
            <input type="number" min="1" max="720" value={plannedMins}
              onChange={(event) => setPlannedMins(Math.max(1, Math.min(720, Number(event.target.value))))}
              className="zn-app-input w-24 px-3 py-2 text-sm" />
          </label>}
        </fieldset>
        <div className="space-y-1.5">
            <label
              className={`block text-xs font-semibold uppercase tracking-wider ${
                immersive ? 'text-[#b5c9e2]' : 'text-[#425b76] dark:text-[#b5c9e2]'
              }`}
            >
              Goal
            </label>
            <select
              aria-label="Goal"
              value={selectedGoalId}
              onChange={(e) => setSelectedGoalId(e.target.value)}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
            >
              <option value="">No linked goal</option>
              {goalsQuery.data?.data && goalsQuery.data.data.length > 0 ? (
                goalsQuery.data.data.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))
              ) : (
                <option value="" disabled>
                  No active goals found
                </option>
              )}
            </select>
          </div>

        {goalsQuery.data?.data && goalsQuery.data.data.length === 0 && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl text-xs text-amber-600 dark:text-amber-400 font-semibold flex items-center justify-between">
            <span>No active goals found.</span>
            <Link href="/goals" className="underline hover:opacity-80">
              Create Goal &rarr;
            </Link>
          </div>
        )}

        <div className="space-y-1.5">
          <label
            className={`block text-xs font-semibold uppercase tracking-wider ${
              immersive ? 'text-[#b5c9e2]' : 'text-[#425b76] dark:text-[#b5c9e2]'
            }`}
          >
            Focus Description
          </label>
          <input
            aria-label="Focus description"
            value={startOutput}
            onChange={(e) => setStartOutput(e.target.value)}
            placeholder="What are you focusing on?"
            className="w-full px-3.5 py-2.5 zn-app-input text-sm"
          />
        </div>

        <button
          type="button"
          onClick={handleStart}
          disabled={startMutation.isPending}
          className="w-full py-3.5 zn-app-btn-primary text-sm font-semibold flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
        >
          <Play size={16} /> {startMutation.isPending ? 'Starting...' : 'Start Session'}
        </button>
      </div>
    ) : (
      <div className="w-full space-y-3">
        {activeSessionQuery.data?.output && (
          <p
            className={`text-xs sm:text-sm font-medium text-center px-3 py-2 rounded-xl border ${
              immersive
                ? 'bg-white/5 border-white/10 text-[#f4f9ff]'
                : 'bg-[#f5f9fe] dark:bg-white/5 border-[#2563d9]/15 dark:border-white/10 text-[#12233b] dark:text-white'
            }`}
          >
            {activeSessionQuery.data.output}
          </p>
        )}

        {activeSessionQuery.data?.status === 'PAUSED' || !running ? (
          <button
            type="button"
            onClick={handleResume}
            disabled={sessionActionPending}
            className="w-full h-12 zn-app-btn-primary text-sm font-semibold flex items-center justify-center gap-2 shadow-md"
          >
            <Play size={16} /> Resume Focus
          </button>
        ) : (
          <button
            type="button"
            onClick={handlePause}
            disabled={sessionActionPending}
            className={`w-full h-12 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
              immersive
                ? 'bg-white/10 border-white/15 text-white hover:bg-white/15'
                : 'bg-white dark:bg-[#102643] border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white hover:border-[#2563d9]/50'
            }`}
          >
            <Pause size={16} /> Pause Session
          </button>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleLogInterruption}
            disabled={sessionActionPending}
            className="min-h-11 flex-1 basis-52 whitespace-nowrap px-2 rounded-xl bg-[#4f7cff]/14 border border-[#4f7cff]/30 text-[#4f7cff] dark:text-[#36d7ff] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-[#4f7cff]/20 transition-colors disabled:opacity-50"
          >
            <AlertCircle size={15} className="shrink-0" /> Log Interruption ({interruptions})
          </button>
          <button
            type="button"
            onClick={handleStopClick}
            disabled={sessionActionPending}
            className="min-h-11 flex-1 basis-52 whitespace-nowrap px-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 shadow-md transition-colors disabled:opacity-50"
          >
            <Square size={14} className="shrink-0" /> Complete Focus Session
          </button>
        </div>
        <p className={`text-center text-xs ${immersive ? 'text-[#b5c9e2]' : 'text-[#425b76] dark:text-[#b5c9e2]'}`}>
          {activeSession?.pauseCount ?? 0} {(activeSession?.pauseCount ?? 0) === 1 ? 'pause' : 'pauses'}
        </p>
      </div>
    )

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      <Modal open={focusMode} onClose={() => setFocusMode(false)} title="Distraction-Free Focus"
        closeText="Exit Focus Mode" fullscreen>
        <div className="max-w-lg w-full flex flex-col items-center text-center space-y-6">
          <p className="text-sm text-textSecondary">Minimal workspace view for uninterrupted execution</p>
          {timerRing(true)}
          {sessionControls(true)}
        </div>
      </Modal>

      {/* Header Banner */}
      <div className="zn-app-card zn-page-masthead p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 w-48 h-48 rounded-full bg-[#2563d9]/14 blur-3xl"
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
              Deep Work Timer
            </h1>
            <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
              Activate high-bandwidth cognitive focus intervals.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setFocusMode(true)}
          className="relative z-10 px-4 py-2.5 rounded-xl bg-white/80 dark:bg-[#071120]/70 border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white hover:border-[#2563d9]/50 dark:hover:border-[#36d7ff]/50 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all"
        >
          <Expand size={15} /> Distraction-Free Focus
        </button>
      </div>

      {/* Focus workspace and weekly stats */}
      <div className="zn-focus-layout">
        {/* Prominent Balanced Timer Card */}
        <div
          className="zn-app-card-neon zn-focus-chronograph zn-focus-session-panel"
        >
          <div className="flex items-center justify-center">{timerRing(false)}</div>
          <div className="zn-focus-setup w-full max-w-sm flex-1 basis-56 min-w-0">{sessionControls(false)}</div>
        </div>
        {/* Weekly Focus Stats */}
        {analytics?.weeklyHistory && (
          <div className="zn-app-card p-6 sm:p-7 flex flex-col justify-between space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="zn-app-heading text-sm sm:text-base font-bold text-[#12233b] dark:text-white flex items-center gap-2">
                <Calendar size={16} className="text-[#2563d9] dark:text-[#36d7ff]" />
                Weekly Focus Stats
              </h2>
              <Link
                href="/deep-work/history"
                className="text-xs font-bold text-[#2563d9] dark:text-[#36d7ff] hover:underline"
              >
                View History &rarr;
              </Link>
            </div>

            <div className="h-56 w-full flex items-end justify-between gap-2 pt-6 px-1">
              {(() => {
                const maxMins = Math.max(
                  ...analytics.weeklyHistory.map((d: { minutes?: number }) => d.minutes || 0),
                  60
                )
                return analytics.weeklyHistory.map(
                  (
                    d: { minutes: number; isFuture?: boolean; day: string; dateStr?: string },
                    i: number
                  ) => (
                    <button
                      key={i}
                      type="button"
                      disabled={d.isFuture}
                      aria-label={d.day + ', ' + d.minutes + ' focus minutes'}
                      onClick={() => handleDayClick(d)}
                      className={`flex flex-col items-center gap-2 flex-1 group ${
                        !d.isFuture ? 'cursor-pointer' : 'opacity-65'
                      }`}
                    >
                      <span className="text-[11px] font-bold text-[#2563d9] dark:text-[#36d7ff] opacity-100 sm:opacity-65 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                        {d.minutes}m
                      </span>
                      <div className="w-full max-w-[40px] bg-[#e7eff9] dark:bg-white/8 rounded-t-2xl relative overflow-hidden h-36">
                        {!d.isFuture ? (
                          <motion.div
                            initial={prefersReduced ? false : { height: 0 }}
                            animate={{ height: `${(d.minutes / maxMins) * 100}%` }}
                            transition={{ duration: 0.6, delay: i * 0.05 }}
                            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#2563d9] via-[#4f7cff] to-[#36d7ff] rounded-t-2xl"
                          />
                        ) : (
                          <div
                            className="absolute inset-0 border border-dashed border-[#2563d9]/25 dark:border-white/15 rounded-t-2xl flex items-center justify-center"
                            title="Coming soon"
                          >
                            <span className="text-[8px] text-[#425b76]/50 dark:text-[#b5c9e2]/40 -rotate-90 whitespace-nowrap font-bold uppercase">
                              Future
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="text-center leading-tight">
                        <span className="text-xs font-bold text-[#12233b] dark:text-white block">
                          {d.day}
                        </span>
                        <span className="text-[10px] text-[#425b76] dark:text-[#b5c9e2]">
                          {d.dateStr}
                        </span>
                      </div>
                    </button>
                  )
                )
              })()}
            </div>
          </div>
        )}

      </div>

      {/* 3 Metric Cards */}
      <div className="zn-metric-grid">
        <div className="zn-app-card zn-app-card-interactive p-5 sm:p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#2563d9]/12 text-[#2563d9] dark:text-[#72a7ff] flex items-center justify-center shrink-0">
            <Hourglass size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#425b76] dark:text-[#b5c9e2] uppercase tracking-wider">
              Total Time Today
            </p>
            <p className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#12233b] dark:text-white mt-0.5">
              {analytics ? formatHours(analytics.todayTotalMinutes) : '0m'}
            </p>
          </div>
        </div>

        <div className="zn-app-card zn-app-card-interactive p-5 sm:p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#36d7ff]/12 text-[#087b94] dark:text-[#36d7ff] flex items-center justify-center shrink-0">
            <Flame size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#425b76] dark:text-[#b5c9e2] uppercase tracking-wider">
              Current Streak
            </p>
            <p className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#12233b] dark:text-white mt-0.5">
              {analytics ? `${analytics.streakDays} Days` : '0 Days'}
            </p>
          </div>
        </div>

        <div className="zn-app-card zn-app-card-interactive p-5 sm:p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#4f7cff]/12 text-[#4f7cff] dark:text-[#36d7ff] flex items-center justify-center shrink-0">
            <Award size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#425b76] dark:text-[#b5c9e2] uppercase tracking-wider">
              Average Session
            </p>
            <p className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#087b94] dark:text-[#36d7ff] mt-0.5">
              {analytics ? `${analytics.averageSessionMinutes} min` : '0 min'}
            </p>
          </div>
        </div>
      </div>

      {/* Focus Log History */}
      <div className="zn-app-card p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="zn-app-heading text-base font-bold text-[#12233b] dark:text-white">
            Focus Log History
          </h2>
          <Link
            href="/deep-work/history"
            className="text-xs font-bold text-[#2563d9] dark:text-[#36d7ff] hover:underline"
          >
            Full History &rarr;
          </Link>
        </div>

        {historyQuery.isLoading && historySessions.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#425b76] dark:text-[#b5c9e2] font-bold">
            Syncing history logs...
          </div>
        ) : historySessions.length === 0 ? (
          <p className="text-sm text-[#425b76] dark:text-[#b5c9e2] italic text-center py-6">
            No focus sessions found.
          </p>
        ) : (
          <div className="divide-y divide-[#2563d9]/10 dark:divide-white/10">
            {historySessions.map((s) => {
              const parseDateSafely = (val: string) => {
                try {
                  const d = new Date(val)
                  if (isNaN(d.getTime())) return 'Recently'
                  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                } catch {
                  return 'Recently'
                }
              }
              const startFormatted = parseDateSafely(s.startedAt)
              const endFormatted = s.endedAt ? parseDateSafely(s.endedAt) : 'Ongoing'
              const linkedGoal =
                s.goalId && Array.isArray(goalsQuery.data?.data)
                  ? goalsQuery.data.data.find((g) => g.id === s.goalId)
                  : null

              return (
                <div
                  key={s.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-4 first:pt-0 last:pb-0 gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-[#12233b] dark:text-white text-sm">
                        {startFormatted} – {endFormatted}
                      </p>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          s.status === 'COMPLETED'
                            ? 'bg-[#36d7ff]/12 text-[#087b94] dark:text-[#36d7ff]'
                            : 'bg-[#2563d9]/12 text-[#2563d9] dark:text-[#72a7ff]'
                        }`}
                      >
                        {s.status || 'LOGGED'}
                      </span>
                      {linkedGoal && (
                        <Link
                          href={`/goals/detail/?id=${linkedGoal.id}`}
                          className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2563d9]/10 text-[#2563d9] dark:text-[#36d7ff]"
                        >
                          <Target size={10} /> {linkedGoal.title}
                        </Link>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                      {s.output || 'No output details.'}
                    </p>
                    <p className="text-[11px] text-[#425b76] dark:text-[#b5c9e2] font-semibold">
                      {s.interruptions} {s.interruptions === 1 ? 'interruption' : 'interruptions'}
                      {' · '}{s.pauseCount ?? 0} {s.pauseCount === 1 ? 'pause' : 'pauses'}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#2563d9] dark:text-[#36d7ff] bg-[#2563d9]/10 dark:bg-[#36d7ff]/12 px-3.5 py-1.5 rounded-full self-start sm:self-center shrink-0">
                    {s.status === 'ACTIVE' || s.status === 'PAUSED'
                      ? `${s.plannedDurationMinutes} min planned`
                      : `${s.actualDurationMinutes ?? s.plannedDurationMinutes ?? 0} min`}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Session Summary Modal */}
      <Modal open={summaryOpen} onClose={() => setSummaryOpen(false)} title="Session Summary">
        <form className="space-y-5" onSubmit={handleCompleteSubmit}>
          <div className="text-center py-3 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10">
            <p className="zn-app-heading text-3xl sm:text-4xl font-bold text-[#2563d9] dark:text-[#36d7ff] font-mono">
              {formatTime(getElapsedSeconds())}
            </p>
            <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] mt-1 font-medium">
              Total session duration
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
              Interruptions Logged
            </p>
            <p className="text-sm font-semibold text-[#12233b] dark:text-white">{interruptions}</p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
              Output Notes / What was accomplished?
            </label>
            <textarea
              required
              value={outputNotes}
              onChange={(e) => setOutputNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              rows={3}
              placeholder="e.g. Completed authorization APIs and tests"
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-[#2563d9]/10 dark:border-white/10">
            <button
              type="button"
              onClick={() => setSummaryOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={completeMutation.isPending}
              className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
            >
              {completeMutation.isPending ? 'Saving...' : 'Save Session'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Day Sessions Modal */}
      <Modal
        open={viewDayOpen}
        onClose={() => setViewDayOpen(false)}
        title={`Focus Logs - ${selectedDayName}`}
      >
        <div className="space-y-4">
          {loadingDaySessions ? (
            <div className="py-8 text-center text-xs text-[#425b76] dark:text-[#b5c9e2] font-bold animate-pulse">
              Loading focus sessions...
            </div>
          ) : !selectedDaySessions || selectedDaySessions.length === 0 ? (
            <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] italic text-center py-6">
              No completed focus sessions recorded on this day.
            </p>
          ) : (
            <div className="space-y-4 divide-y divide-[#2563d9]/10 dark:divide-white/10 max-h-[380px] overflow-y-auto pr-1">
              {selectedDaySessions.map((s, idx) => (
                <div key={s.id} className={`pt-4 ${idx === 0 ? 'pt-0' : ''}`}>
                  <div className="flex justify-between items-start gap-3">
                    <div className="space-y-1">
                      <p className="font-bold text-[#12233b] dark:text-white text-sm">
                        {new Date(s.startedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        -{' '}
                        {s.endedAt
                          ? new Date(s.endedAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Ongoing'}
                      </p>
                      <p className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
                        {s.output || 'No output details.'}
                      </p>
                      {s.interruptions > 0 && (
                        <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                          {s.interruptions} {s.interruptions === 1 ? 'interruption' : 'interruptions'} logged
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-[#2563d9] dark:text-[#36d7ff] bg-[#2563d9]/10 dark:bg-[#36d7ff]/12 px-2.5 py-0.5 rounded-full inline-block">
                        {s.actualDurationMinutes || s.plannedDurationMinutes || 0} min
                      </span>
                      <div className="text-[11px] font-bold text-[#087b94] dark:text-[#36d7ff] mt-1">
                        Score: {s.deepWorkScore ?? 0}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-end pt-4 border-t border-[#2563d9]/10 dark:border-white/10">
            <button
              type="button"
              onClick={() => setViewDayOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 zn-app-btn-primary px-5 py-2.5 !rounded-full text-xs font-bold shadow-lg flex items-center gap-1.5"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
