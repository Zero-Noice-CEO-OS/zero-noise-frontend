'use client'

import FormError from '@/components/FormError'
import { useAuth } from '@/context/AuthContext'
import { formError } from '@/services/form-error'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import VoiceInput from '@/components/VoiceInput'
import ReportExport from '@/components/ReportExport'
import {
  CheckCircle2,
  Sparkles,
  Smile,
  Meh,
  Frown,
  RefreshCw,
  Send,
  Lock,
  Zap,
  BookOpen,
  Calendar,
  TrendingUp,
  Target,
  Brain,
  Award,
  ClipboardCheck,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useReviews, useGenerateReviewMutation } from '@/hooks/useReviews'
import { useDashboardToday } from '@/hooks/useDashboard'
import { useDailyLogByDate } from '@/hooks/useDailyLogs'

type ReflectionDraft = {
  wins: string
  misses: string
  achievement: string
  challenge: string
  lessons: string
  tomorrowPriorities: string
  energy: number | null
  quickNote: string
}

export default function ReviewsHub() {
  const { user } = useAuth()
  const [reviewError, setReviewError] = useState('')
  const [draftNotice, setDraftNotice] = useState('')
  const [edits, setEdits] = useState<Record<string, Partial<ReflectionDraft>>>({})
  const [savedDraft, setSavedDraft] = useState<{ key: string; data: ReflectionDraft } | null>(null)
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'monthly'>('daily')

  const getLocalDateString = (d = new Date()) => {
    const offset = d.getTimezoneOffset()
    const local = new Date(d.getTime() - offset * 60 * 1000)
    return local.toISOString().split('T')[0]
  }

  const todayStr = getLocalDateString()
  const [selectedDate, setSelectedDate] = useState(todayStr)

  const reviewsQuery = useReviews({ limit: 100 })
  const generateReviewMutation = useGenerateReviewMutation()
  const todayOverviewQuery = useDashboardToday()
  const dailyLogQuery = useDailyLogByDate(selectedDate)

  const [isEditing, setIsEditing] = useState(false)

  const reviews = reviewsQuery.data?.data || []
  const dailyReviews = reviews.filter((r) => r.type === 'Daily')
  const weeklyReviews = reviews.filter((r) => r.type === 'Weekly')
  const monthlyReviews = reviews.filter((r) => r.type === 'Monthly')

  const currentDailyReview = dailyReviews.find((r) => {
    try {
      return r.date.split('T')[0] === selectedDate
    } catch {
      return false
    }
  })

  const draftKey = 'zero-noise:daily-reflection:' + user?.id + ':' + selectedDate
  useEffect(() => {
    setDraftNotice('')
    setReviewError('')
    setIsEditing(false)
    try {
      const stored = localStorage.getItem(draftKey)
      setSavedDraft(stored ? { key: draftKey, data: JSON.parse(stored) as ReflectionDraft } : null)
    } catch {
      setSavedDraft(null)
    }
  }, [draftKey])

  const recommendations = currentDailyReview?.recommendations as { reflection?: Partial<ReflectionDraft>; stats?: { energy?: number } } | undefined
  const draft: ReflectionDraft = {
    wins: '', misses: '', achievement: '', challenge: '', lessons: '', tomorrowPriorities: '', quickNote: '',
    energy: recommendations?.stats?.energy ?? null,
    ...recommendations?.reflection,
    ...(savedDraft?.key === draftKey ? savedDraft.data : {}),
    ...edits[draftKey],
  }
  const { wins, misses, achievement, challenge, lessons, tomorrowPriorities, energy, quickNote } = draft
  const editingReflection = isEditing || savedDraft?.key === draftKey || !!edits[draftKey]

  function changeDraft(changes: Partial<ReflectionDraft>) {
    setDraftNotice('')
    setEdits((previous) => ({ ...previous, [draftKey]: { ...previous[draftKey], ...changes } }))
  }

  function saveDraft() {
    setReviewError('')
    try {
      localStorage.setItem(draftKey, JSON.stringify(draft))
      setSavedDraft({ key: draftKey, data: draft })
      setDraftNotice('Draft saved on this device.')
    } catch {
      setReviewError('Could not save this draft on this device. Your edits are still here.')
    }
  }

  const handleDailySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setReviewError('')
    setDraftNotice('')
    try {
      await generateReviewMutation.mutateAsync({
        type: 'Daily',
        date: selectedDate,
        reflectionData: {
          wins,
          misses,
          achievement,
          challenge,
          lessons,
          tomorrowPriorities,
          quickNote,
          energy: energy ?? undefined,
        },
      })
      setIsEditing(false)
      setEdits(({ [draftKey]: _submitted, ...remaining }) => remaining)
      setSavedDraft(null)
      try { localStorage.removeItem(draftKey) } catch { /* The submitted review is already saved. */ }
      void reviewsQuery.refetch()
    } catch (err) {
      setReviewError(formError(err, 'Could not submit your reflection. Your answers are still here. Try again.'))
    }
  }

  const handleWeeklyGenerate = async () => {
    setReviewError('')
    try {
      await generateReviewMutation.mutateAsync({ type: 'Weekly', date: todayStr })
      reviewsQuery.refetch()
    } catch (e) {
      setReviewError(formError(e, 'Could not generate the weekly review. Try again.'))
    }
  }

  const handleMonthlyGenerate = async () => {
    setReviewError('')
    try {
      await generateReviewMutation.mutateAsync({ type: 'Monthly', date: todayStr })
      reviewsQuery.refetch()
    } catch (e) {
      setReviewError(formError(e, 'Could not generate the monthly review. Try again.'))
    }
  }

  const todayStats = {
    ceoScore: todayOverviewQuery.data?.ceoScore ?? 0,
    energy: energy ?? dailyLogQuery.data?.energy ?? null,
    deepWorkMinutes: todayOverviewQuery.data?.deepWorkSummary?.totalMinutes ?? 0,
    activitiesCount: todayOverviewQuery.data?.activitiesSummary?.count ?? 0,
  }

  const formatMinutes = (mins: number) => {
    if (!mins) return '0h 0m'
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return `${h}h ${m}m`
  }

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      <FormError message={reviewError} />
      {activeTab === 'daily' && draftNotice && <p role="status" className="text-sm text-textSecondary">{draftNotice}</p>}
      {/* Header Banner */}
      <div className="zn-app-card zn-page-masthead p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 w-48 h-48 rounded-full bg-[#2563d9]/14 blur-3xl"
        />
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563d9] to-[#36d7ff] text-white flex items-center justify-center shadow-md shrink-0">
            <ClipboardCheck size={22} />
          </div>
          <div>
            <h1
              className="zn-app-heading font-bold text-[#12233b] dark:text-[#f4f9ff] leading-tight"
              style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)' }}
            >
              Executive Reviews
            </h1>
            <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
              Reflect on execution velocity, align objectives, and extract AI insights.
            </p>
          </div>
        </div>
      </div>

      <ReportExport />

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none" role="tablist" aria-label="Review periods">
        {[
          { id: 'daily', label: 'Daily Reflection' },
          { id: 'weekly', label: 'Weekly Summary' },
          { id: 'monthly', label: 'Monthly Audit' },
        ].map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setReviewError('')
                setActiveTab(tab.id as 'daily' | 'weekly' | 'monthly')
              }}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                active
                  ? 'zn-app-btn-primary text-white shadow-sm'
                  : 'bg-white/80 dark:bg-[#102643]/80 text-[#425b76] dark:text-[#b5c9e2] border border-[#2563d9]/15 dark:border-white/10 hover:border-[#2563d9]/40'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab 1: Daily Reflection */}
      {activeTab === 'daily' && (
        <div className="zn-review-workbench">
          {/* Left/Middle: Reflection Form or Locked View */}
          <div className="lg:col-span-2 space-y-6">
            {!currentDailyReview || editingReflection ? (
              <form onSubmit={handleDailySubmit} className="zn-app-card zn-review-form p-6 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2563d9]/10 dark:border-white/10 pb-4">
                  <div>
                    <h2 className="zn-app-heading text-base font-bold text-[#12233b] dark:text-white">
                      End-of-Day Reflection
                    </h2>
                    <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
                      Answer honestly to extract clean execution scores.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563d9] dark:text-[#36d7ff] bg-[#2563d9]/10 dark:bg-[#36d7ff]/12 px-3.5 py-1.5 rounded-full">
                    <Calendar size={13} /> {selectedDate}
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                      What went well today?
                    </label>
                    <textarea
                      required
                      value={wins}
                      onChange={(e) => changeDraft({ wins: e.target.value })}
                      className="w-full px-3.5 py-3 zn-app-input text-sm"
                      rows={3}
                      placeholder="Identified wins, shipped modules, resolved issues..."
                    />
                    <VoiceInput context="reflection" onTranscript={(text) => changeDraft({ wins: [wins, text].filter(Boolean).join(' ') })} />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                      What didn&apos;t go well?
                    </label>
                    <textarea
                      required
                      value={misses}
                      onChange={(e) => changeDraft({ misses: e.target.value })}
                      className="w-full px-3.5 py-3 zn-app-input text-sm"
                      rows={3}
                      placeholder="Distractions, dependency blockers, skipped tasks..."
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                        Biggest achievement
                      </label>
                      <input
                        required
                        value={achievement}
                        onChange={(e) => changeDraft({ achievement: e.target.value })}
                        className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                        placeholder="Single major highlight"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                        Biggest challenge
                      </label>
                      <input
                        required
                        value={challenge}
                        onChange={(e) => changeDraft({ challenge: e.target.value })}
                        className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                        placeholder="Key blocker or friction point"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                      One improvement
                    </label>
                    <input
                      required
                      value={lessons}
                      onChange={(e) => changeDraft({ lessons: e.target.value })}
                      className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                      placeholder="Tactical adjustment for the next session"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                      Top priorities for tomorrow
                    </label>
                    <input
                      required
                      value={tomorrowPriorities}
                      onChange={(e) => changeDraft({ tomorrowPriorities: e.target.value })}
                      className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                      placeholder="e.g. Complete review screen, schedule pitch"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-[#2563d9]/10 dark:border-white/10">
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => {
                        setEdits(({ [draftKey]: _discarded, ...remaining }) => remaining)
                        setIsEditing(false)
                      }}
                      className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#425b76] dark:text-[#b5c9e2] text-xs font-semibold"
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={saveDraft}
                    className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
                  >
                    Save Draft
                  </button>
                  <button
                    type="submit"
                    disabled={generateReviewMutation.isPending}
                    className="px-5 py-2.5 zn-app-btn-primary text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-md disabled:opacity-50"
                  >
                    <Send size={14} />{' '}
                    {generateReviewMutation.isPending ? 'Locking...' : 'Submit Review'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="bg-[#36d7ff]/12 border border-[#36d7ff]/30 text-[#087b94] dark:text-[#36d7ff] text-xs sm:text-sm font-semibold px-4 py-3.5 rounded-2xl flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 size={17} /> Review submitted successfully
                  </span>
                  <span className="flex items-center gap-1 bg-[#36d7ff]/20 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-bold">
                    <Lock size={11} /> Locked
                  </span>
                </div>

                <div className="zn-app-card-neon p-6 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2563d9]/12 dark:border-white/10 pb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles size={17} className="text-[#2563d9] dark:text-[#36d7ff]" />
                      <h3 className="zn-app-heading text-sm font-bold text-[#12233b] dark:text-white uppercase tracking-wider">
                        AI Coach Summary
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        generateReviewMutation.mutateAsync({ type: 'Daily', date: selectedDate })
                      }
                      disabled={generateReviewMutation.isPending}
                      className="px-3.5 py-1.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 bg-white/80 dark:bg-[#071120]/60 text-[#12233b] dark:text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <RefreshCw
                        size={12}
                        className={generateReviewMutation.isPending ? 'animate-spin' : ''}
                      />
                      Regenerate
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed text-[#12233b] dark:text-[#f4f9ff] border-l-2 border-[#2563d9] dark:border-[#36d7ff] pl-4 py-1">
                    {currentDailyReview.summary}
                  </p>

                  {currentDailyReview.recommendations &&
                    (currentDailyReview.recommendations as any).strengths && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase text-[#087b94] dark:text-[#36d7ff] tracking-wider">
                            Strengths &amp; Wins
                          </h4>
                          <div className="space-y-1.5">
                            {(currentDailyReview.recommendations as any).strengths.map(
                              (str: string, i: number) => (
                                <p key={i} className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                                  • {str}
                                </p>
                              )
                            )}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase text-[#2563d9] dark:text-[#72a7ff] tracking-wider">
                            Coach Recommendations
                          </h4>
                          <div className="space-y-1.5">
                            {(currentDailyReview.recommendations as any).recommendations.map(
                              (rec: string, i: number) => (
                                <p key={i} className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                                  • {rec}
                                </p>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                  <div className="flex flex-wrap justify-between items-center gap-2 pt-4 border-t border-[#2563d9]/10 dark:border-white/10 text-xs text-[#425b76] dark:text-[#b5c9e2]">
                    <span>
                      Generated {new Date(currentDailyReview.createdAt).toLocaleDateString()}
                    </span>
                    <span className="italic text-[#2563d9] dark:text-[#36d7ff]">
                      &ldquo;
                      {(currentDailyReview.recommendations as any)?.motivationalMessage ||
                        'Keep focusing!'}
                      &rdquo;
                    </span>
                  </div>
                </div>

                <div className="zn-app-card p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#2563d9]/10 dark:border-white/10 pb-3">
                    <h3 className="zn-app-heading text-xs font-bold uppercase tracking-wider text-[#12233b] dark:text-white">
                      Your Reflection
                    </h3>
                    {selectedDate === todayStr && (
                      <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="text-xs text-[#2563d9] dark:text-[#36d7ff] font-bold hover:underline"
                      >
                        Edit Reflection
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div>
                      <p className="font-bold text-[11px] text-[#425b76] dark:text-[#b5c9e2] uppercase tracking-wider">
                        What went well today?
                      </p>
                      <p className="text-[#12233b] dark:text-white mt-1">{wins || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="font-bold text-[11px] text-[#425b76] dark:text-[#b5c9e2] uppercase tracking-wider">
                        What didn&apos;t go well?
                      </p>
                      <p className="text-[#12233b] dark:text-white mt-1">{misses || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="font-bold text-[11px] text-[#425b76] dark:text-[#b5c9e2] uppercase tracking-wider">
                        Biggest achievement
                      </p>
                      <p className="text-[#12233b] dark:text-white mt-1">{achievement || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="font-bold text-[11px] text-[#425b76] dark:text-[#b5c9e2] uppercase tracking-wider">
                        Biggest challenge
                      </p>
                      <p className="text-[#12233b] dark:text-white mt-1">{challenge || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Scores & Journal History */}
          <div className="space-y-6">
            <div className="zn-app-card p-6 space-y-4">
              <h3 className="zn-app-heading text-xs font-bold text-[#12233b] dark:text-white uppercase tracking-wider border-b border-[#2563d9]/10 dark:border-white/10 pb-2.5">
                Scores &amp; Summary
              </h3>

              <div className="space-y-4 pt-1">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 shrink-0 flex items-center justify-center bg-gradient-to-br from-[#2563d9]/12 to-[#36d7ff]/12 border border-[#2563d9]/25 dark:border-[#36d7ff]/30 rounded-full">
                    <span className="zn-app-heading text-lg font-bold text-[#2563d9] dark:text-[#36d7ff]">
                      {currentDailyReview
                        ? (currentDailyReview.recommendations as any).stats?.ceoScore ?? 0
                        : todayStats.ceoScore}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
                      CEO Score
                    </span>
                    <p className="text-sm font-bold text-[#12233b] dark:text-white mt-0.5">
                      {currentDailyReview
                        ? (currentDailyReview.recommendations as any).stats?.ceoScore ?? 0
                        : todayStats.ceoScore}{' '}
                      / 100
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 border-t border-[#2563d9]/10 dark:border-white/10 pt-3">
                  <div className="p-2 rounded-xl bg-[#36d7ff]/12 text-[#087b94] dark:text-[#36d7ff]">
                    <Smile size={18} />
                  </div>
                  <div>
                    <span className="text-[11px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
                      Energy Level
                    </span>
                    <p className="text-sm font-bold text-[#12233b] dark:text-white">
                      {currentDailyReview
                        ? (currentDailyReview.recommendations as any).stats?.energy ?? '—'
                        : todayStats.energy ?? '—'}{' '}
                      / 10
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 border-t border-[#2563d9]/10 dark:border-white/10 pt-3">
                  <div className="p-2 rounded-xl bg-[#2563d9]/12 text-[#2563d9] dark:text-[#72a7ff]">
                    <Zap size={18} />
                  </div>
                  <div>
                    <span className="text-[11px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
                      Deep Work Time
                    </span>
                    <p className="text-sm font-bold text-[#12233b] dark:text-white">
                      {formatMinutes(
                        currentDailyReview
                          ? (currentDailyReview.recommendations as any).stats
                              ?.deepWorkTotalMinutes ?? 0
                          : todayStats.deepWorkMinutes
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 border-t border-[#2563d9]/10 dark:border-white/10 pt-3">
                  <div className="p-2 rounded-xl bg-[#4f7cff]/12 text-[#4f7cff] dark:text-[#36d7ff]">
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <span className="text-[11px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
                      Activities Logged
                    </span>
                    <p className="text-sm font-bold text-[#12233b] dark:text-white">
                      {currentDailyReview
                        ? (currentDailyReview.recommendations as any).stats?.activitiesLogged ?? 0
                        : todayStats.activitiesCount}{' '}
                      sessions
                    </p>
                  </div>
                </div>
              </div>

              {!currentDailyReview && (
                <div className="space-y-2 pt-3 border-t border-[#2563d9]/10 dark:border-white/10">
                  <span className="text-[11px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
                    Mood / Mind State
                  </span>
                  <div className="flex gap-2">
                    {[
                      { val: 9, label: 'Optimal', icon: Smile },
                      { val: 7, label: 'Steady', icon: Meh },
                      { val: 4, label: 'Drained', icon: Frown },
                    ].map((m) => (
                      <button
                        type="button"
                        key={m.val}
                        onClick={() => changeDraft({ energy: m.val })}
                        className={`flex-1 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1 transition-all ${
                          todayStats.energy === m.val
                            ? 'bg-[#2563d9]/12 border-[#2563d9] dark:border-[#36d7ff] text-[#2563d9] dark:text-[#36d7ff]'
                            : 'bg-white/60 dark:bg-[#071120]/60 border-[#2563d9]/15 dark:border-white/10 text-[#425b76] dark:text-[#b5c9e2]'
                        }`}
                      >
                        <m.icon size={13} /> {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!currentDailyReview && (
                <div className="space-y-1.5 pt-2">
                  <label className="block text-[11px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
                    Quick Notes
                  </label>
                  <input
                    value={quickNote}
                    onChange={(e) => changeDraft({ quickNote: e.target.value })}
                    className="w-full px-3.5 py-2.5 zn-app-input text-xs sm:text-sm"
                    placeholder="Mindset, blockers, focus triggers..."
                  />
                </div>
              )}
            </div>

            {/* Journal History */}
            <div className="zn-app-card p-6 space-y-4">
              <h3 className="zn-app-heading text-xs font-bold text-[#12233b] dark:text-white uppercase tracking-wider">
                Journal History
              </h3>
              <div className="space-y-2.5 overflow-y-auto max-h-[260px] pr-1">
                {dailyReviews.map((log) => {
                  const logDate = log.date.split('T')[0]
                  const isActive = selectedDate === logDate
                  return (
                    <div
                      key={log.id}
                      className={`flex items-center justify-between py-2.5 px-3 rounded-xl border transition-all ${
                        isActive
                          ? 'bg-[#2563d9]/10 border-[#2563d9]/30 dark:border-[#36d7ff]/35'
                          : 'border-[#2563d9]/10 dark:border-white/8 hover:bg-[#f5f9fe] dark:hover:bg-white/5'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedDate(logDate)}
                        className="flex-1 text-left"
                      >
                        <p className="text-xs font-bold text-[#12233b] dark:text-white">{logDate}</p>
                        <p className="text-[11px] text-[#425b76] dark:text-[#b5c9e2]">
                          Energy: {(log.recommendations as any).stats?.energy ?? '—'}/10
                        </p>
                      </button>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          href={`/reviews/detail?id=${log.id}`}
                          className="text-[11px] text-[#2563d9] dark:text-[#36d7ff] hover:underline font-bold"
                        >
                          Details &rarr;
                        </Link>
                      </div>
                    </div>
                  )
                })}
                {dailyReviews.length === 0 && (
                  <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] italic text-center py-6">
                    No logged reflections.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Weekly Summary */}
      {activeTab === 'weekly' && (
        <div className="zn-app-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2563d9]/12 dark:border-white/10 pb-5">
            <div>
              <h2 className="zn-app-heading text-lg font-bold text-[#12233b] dark:text-white">
                Weekly Performance Summary
              </h2>
              <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
                Aggregated execution statistics for the past 7 days.
              </p>
            </div>
            <button
              type="button"
              onClick={handleWeeklyGenerate}
              disabled={generateReviewMutation.isPending}
              className="px-5 py-2.5 zn-app-btn-primary text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-md disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={generateReviewMutation.isPending ? 'animate-spin' : ''}
              />
              {generateReviewMutation.isPending ? 'Generating...' : 'Refresh Insights'}
            </button>
          </div>

          {weeklyReviews.length > 0 ? (
            (() => {
              const latestWeekly = weeklyReviews[0]
              const recs = latestWeekly.recommendations as any
              return (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10">
                      <Zap size={16} className="text-[#2563d9] dark:text-[#36d7ff] mb-2" />
                      <p className="zn-app-heading text-2xl font-bold text-[#12233b] dark:text-white">
                        {formatMinutes(recs?.stats?.deepWorkTotalMinutes ?? 0)}
                      </p>
                      <p className="text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2] mt-1">
                        Deep Work Logged
                      </p>
                    </div>
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10">
                      <Award size={16} className="text-[#087b94] dark:text-[#36d7ff] mb-2" />
                      <p className="zn-app-heading text-2xl font-bold text-[#087b94] dark:text-[#36d7ff]">
                        {recs?.stats?.ceoScore ?? 0}/100
                      </p>
                      <p className="text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2] mt-1">
                        Average CEO Score
                      </p>
                    </div>
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10">
                      <Target size={16} className="text-[#4f7cff] mb-2" />
                      <p className="zn-app-heading text-2xl font-bold text-[#12233b] dark:text-white">
                        {recs?.stats?.goalsAdvanced ?? 0} goals
                      </p>
                      <p className="text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2] mt-1">
                        Goals Advanced
                      </p>
                    </div>
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10">
                      <Brain size={16} className="text-[#72a7ff] mb-2" />
                      <p className="zn-app-heading text-2xl font-bold text-[#12233b] dark:text-white">
                        {recs?.stats?.skillPracticeCount ?? 0} skills
                      </p>
                      <p className="text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2] mt-1">
                        Skills Practiced
                      </p>
                    </div>
                  </div>

                  <div className="zn-app-card-neon p-6 space-y-3">
                    <h3 className="zn-app-heading text-sm font-bold text-[#12233b] dark:text-white uppercase tracking-wider flex items-center gap-2">
                      <Sparkles size={15} className="text-[#2563d9] dark:text-[#36d7ff]" />
                      AI Executive Coach Summary
                    </h3>
                    <p className="text-sm leading-relaxed text-[#12233b] dark:text-[#f4f9ff]">
                      {latestWeekly.summary}
                    </p>
                  </div>

                  {recs && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/60 border border-[#2563d9]/12 dark:border-white/10 space-y-2.5">
                        <h4 className="text-xs font-bold uppercase text-[#087b94] dark:text-[#36d7ff] tracking-wider">
                          Weekly Wins
                        </h4>
                        <div className="space-y-1.5">
                          {recs.strengths?.map((str: string, i: number) => (
                            <p key={i} className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                              • {str}
                            </p>
                          ))}
                        </div>
                      </div>
                      <div className="p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/60 border border-[#2563d9]/12 dark:border-white/10 space-y-2.5">
                        <h4 className="text-xs font-bold uppercase text-red-500 tracking-wider">
                          Weekly Misses
                        </h4>
                        <div className="space-y-1.5">
                          {recs.weaknesses?.map((weak: string, i: number) => (
                            <p key={i} className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                              • {weak}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {recs?.recommendations && (
                    <div className="p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/60 border border-[#2563d9]/12 dark:border-white/10 space-y-2.5">
                      <h4 className="text-xs font-bold uppercase text-[#2563d9] dark:text-[#36d7ff] tracking-wider">
                        Strategic Recommendations
                      </h4>
                      <div className="space-y-1.5">
                        {recs.recommendations.map((rec: string, i: number) => (
                          <p key={i} className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                            • {rec}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })()
          ) : (
            <div className="text-center py-12 space-y-4">
              <p className="text-sm text-[#425b76] dark:text-[#b5c9e2] italic">
                No weekly reviews generated yet.
              </p>
              <button
                type="button"
                onClick={handleWeeklyGenerate}
                disabled={generateReviewMutation.isPending}
                className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold"
              >
                Generate First Weekly Review
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Monthly Audit */}
      {activeTab === 'monthly' && (
        <div className="zn-app-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2563d9]/12 dark:border-white/10 pb-5">
            <div>
              <h2 className="zn-app-heading text-lg font-bold text-[#12233b] dark:text-white">
                Monthly Audit Report
              </h2>
              <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
                Comprehensive audit of capabilities growth, focus streaks, and CEO score trend.
              </p>
            </div>
            <button
              type="button"
              onClick={handleMonthlyGenerate}
              disabled={generateReviewMutation.isPending}
              className="px-5 py-2.5 zn-app-btn-primary text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-md disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={generateReviewMutation.isPending ? 'animate-spin' : ''}
              />
              {generateReviewMutation.isPending ? 'Generating...' : 'Generate Audit'}
            </button>
          </div>

          {monthlyReviews.length > 0 ? (
            (() => {
              const latestMonthly = monthlyReviews[0]
              const recs = latestMonthly.recommendations as any
              return (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10">
                      <Zap size={16} className="text-[#2563d9] dark:text-[#36d7ff] mb-2" />
                      <p className="zn-app-heading text-2xl font-bold text-[#12233b] dark:text-white">
                        {formatMinutes(recs?.stats?.deepWorkTotalMinutes ?? 0)}
                      </p>
                      <p className="text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2] mt-1">
                        Deep Work Hours
                      </p>
                    </div>
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10">
                      <Target size={16} className="text-[#087b94] dark:text-[#36d7ff] mb-2" />
                      <p className="zn-app-heading text-2xl font-bold text-[#087b94] dark:text-[#36d7ff]">
                        {recs?.stats?.goalsStatus || 'Active'}
                      </p>
                      <p className="text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2] mt-1">
                        Goals Status
                      </p>
                    </div>
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10">
                      <TrendingUp size={16} className="text-[#4f7cff] mb-2" />
                      <p className="zn-app-heading text-2xl font-bold text-[#12233b] dark:text-white">
                        {recs?.stats?.avgSkillGrowth ?? '—'}
                      </p>
                      <p className="text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2] mt-1">
                        Avg Skill Growth
                      </p>
                    </div>
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/70 border border-[#2563d9]/15 dark:border-white/10">
                      <Award size={16} className="text-[#72a7ff] mb-2" />
                      <p className="zn-app-heading text-2xl font-bold text-[#12233b] dark:text-white">
                        {recs?.stats?.classification || 'Active'}
                      </p>
                      <p className="text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2] mt-1">
                        Classification
                      </p>
                    </div>
                  </div>

                  <div className="zn-app-card-neon p-6 space-y-3">
                    <h3 className="zn-app-heading text-sm font-bold text-[#12233b] dark:text-white uppercase tracking-wider flex items-center gap-2">
                      <Sparkles size={15} className="text-[#2563d9] dark:text-[#36d7ff]" />
                      AI Executive Monthly Insights
                    </h3>
                    <p className="text-sm leading-relaxed text-[#12233b] dark:text-[#f4f9ff]">
                      {latestMonthly.summary}
                    </p>
                  </div>

                  {recs && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/60 border border-[#2563d9]/12 dark:border-white/10 space-y-2.5">
                        <h4 className="text-xs font-bold uppercase text-[#087b94] dark:text-[#36d7ff] tracking-wider">
                          Key Wins &amp; Sustained Habits
                        </h4>
                        <div className="space-y-1.5">
                          {recs.strengths?.map((str: string, i: number) => (
                            <p key={i} className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                              • {str}
                            </p>
                          ))}
                        </div>
                      </div>
                      <div className="p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/60 border border-[#2563d9]/12 dark:border-white/10 space-y-2.5">
                        <h4 className="text-xs font-bold uppercase text-red-500 tracking-wider">
                          Long-Term Bottlenecks
                        </h4>
                        <div className="space-y-1.5">
                          {recs.weaknesses?.map((weak: string, i: number) => (
                            <p key={i} className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                              • {weak}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {recs?.recommendations && (
                    <div className="p-5 rounded-2xl bg-[#f5f9fe] dark:bg-[#071120]/60 border border-[#2563d9]/12 dark:border-white/10 space-y-2.5">
                      <h4 className="text-xs font-bold uppercase text-[#2563d9] dark:text-[#36d7ff] tracking-wider">
                        Strategic Goals Recommendations
                      </h4>
                      <div className="space-y-1.5">
                        {recs.recommendations.map((rec: string, i: number) => (
                          <p key={i} className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2]">
                            • {rec}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })()
          ) : (
            <div className="text-center py-12 space-y-4">
              <p className="text-sm text-[#425b76] dark:text-[#b5c9e2] italic">
                No monthly audits generated yet.
              </p>
              <button
                type="button"
                onClick={handleMonthlyGenerate}
                disabled={generateReviewMutation.isPending}
                className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold"
              >
                Generate First Monthly Audit
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
