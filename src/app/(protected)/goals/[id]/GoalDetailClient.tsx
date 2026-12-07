'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import {
  ArrowLeft,
  Edit2,
  Trash2,
  TrendingUp,
  CheckCircle,
  Clock,
  Sparkles,
  ListTodo,
  ChevronRight,
} from 'lucide-react'
import Modal from '@/components/Modal'
import { useGoal, useArchiveGoalMutation, useUpdateGoalProgressMutation } from '@/hooks/useGoals'
import { goalErrorMessage, goalLevelLabels } from '@/services/goal-service'
import GoalProgressChart from './GoalProgressChart'

type GoalTab = 'overview' | 'activities' | 'deepwork' | 'history' | 'updates' | 'insight'

export default function GoalDetail() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const id = (params?.id as string) || (searchParams?.get('id') as string)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [progressOpen, setProgressOpen] = useState(false)
  const [progressValue, setProgressValue] = useState('')
  const [activeTab, setActiveTab] = useState<GoalTab>('overview')

  const goalQuery = useGoal(id)
  const archiveMutation = useArchiveGoalMutation()
  const progressMutation = useUpdateGoalProgressMutation()

  const goal = goalQuery.data
  const activities = goal?.activities || []
  const deepWorkSessions = goal?.deepWorkSessions || []
  const timeline = goal?.timeline || []
  const recentUpdates = goal?.recentUpdates || []
  const aiInsight = goal?.aiInsight || ''

  const handleArchive = async () => {
    try {
      await archiveMutation.mutateAsync(id)
      setDeleteOpen(false)
      router.push('/goals')
    } catch (err) {
      console.error(err)
    }
  }

  if (goalQuery.isLoading) {
    return (
      <div className="zn-app-card p-12 flex flex-col items-center justify-center min-h-[300px]">
        <div className="w-8 h-8 border-4 border-[#6C3BFF]/20 border-t-[#6C3BFF] rounded-full animate-spin" />
        <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] font-bold mt-4 uppercase tracking-wider">
          Syncing goal variables...
        </p>
      </div>
    )
  }

  if (!goal) {
    return (
      <div className="space-y-6 pb-16">
        <Link
          href="/goals"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
        >
          <ArrowLeft size={15} /> Back to Goals
        </Link>
        <div className="zn-app-card p-12 text-center text-sm text-[#47516D] dark:text-[#B9C4DE] font-medium">
          Goal not found.
        </div>
      </div>
    )
  }

  const progressPercent = Number.isFinite(goal.progress) ? goal.progress : 0
  const nextValue = Number(progressValue)
  const canSaveProgress = !!progressValue.trim() && Number.isFinite(nextValue) && nextValue !== goal.currentValue

  async function saveProgress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSaveProgress || progressMutation.isPending) return
    try {
      await progressMutation.mutateAsync({ id, currentValue: nextValue })
      setActiveTab('history')
      setProgressOpen(false)
    } catch {
      // The modal displays the mutation error and keeps the entered value.
    }
  }

  const formatMetricValue = (val: number) => {
    if (
      goal.metric.toLowerCase().includes('dollar') ||
      goal.metric.toLowerCase().includes('mrr') ||
      goal.metric.includes('$')
    ) {
      return `$${val.toLocaleString()}`
    }
    return val.toLocaleString()
  }

  const timeRemaining = new Date(goal.deadline).getTime() - new Date().getTime()
  const daysRemaining = Math.max(0, Math.ceil(timeRemaining / (1000 * 60 * 60 * 24)))
  const isHealthy = goal.status === 'Completed' || goal.status === 'On Track'
  const isBehind =
    goal.status === 'Behind Schedule' || goal.status === 'At Risk' || goal.status === 'Overdue'

  return (
    <div className="space-y-6 pb-16">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-[#47516D] dark:text-[#B9C4DE]">
        <Link href="/goals" className="hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors">
          Goals
        </Link>
        <ChevronRight size={13} />
        <span className="text-[#111735] dark:text-white truncate max-w-[260px]">{goal.title}</span>
      </nav>

      {/* Header Banner */}
      <div className="zn-app-card p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border bg-[#6C3BFF]/10 text-[#6C3BFF] dark:text-[#8A65F7] border-[#6C3BFF]/25">
              {goalLevelLabels[goal.level]}
            </span>
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                isHealthy
                  ? 'bg-[#00DDF1]/12 text-[#0099AD] dark:text-[#00DDF1] border-[#00DDF1]/30'
                  : goal.status === 'At Risk'
                    ? 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25'
                    : 'bg-red-500/12 text-red-600 dark:text-red-400 border-red-500/25'
              }`}
            >
              {goal.status}
            </span>
          </div>
          <h1
            className="zn-app-heading font-bold text-[#111735] dark:text-white leading-tight break-words"
            style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.15rem)' }}
          >
            {goal.title}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          {goal.status !== 'Archived' && (
            <button type="button" onClick={() => {
              progressMutation.reset()
              setProgressValue(String(goal.currentValue))
              setProgressOpen(true)
            }} className="px-4 py-2.5 zn-app-btn-primary text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5">
              <TrendingUp size={14} /> Update Progress
            </button>
          )}
          <Link
            href={`/goals/edit/?id=${id}`}
            className="px-4 py-2.5 rounded-xl bg-white/80 dark:bg-[#090D20]/70 border border-[#6C3BFF]/20 dark:border-white/15 text-[#111735] dark:text-white font-semibold text-xs sm:text-sm hover:border-[#6C3BFF]/50 transition-all inline-flex items-center gap-1.5"
          >
            <Edit2 size={14} /> Edit Goal
          </Link>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 font-semibold text-xs sm:text-sm hover:bg-red-500/20 transition-all inline-flex items-center gap-1.5"
          >
            <Trash2 size={14} /> Archive Goal
          </button>
        </div>
      </div>

      {/* 5 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
        <div className="zn-app-card p-5 space-y-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
            Progress
          </span>
          <div className="zn-app-heading text-2xl sm:text-3xl font-bold text-[#6C3BFF] dark:text-[#00DDF1]">
            {progressPercent}%
          </div>
          <div className="w-full h-2 bg-[#EDF1FF] dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#6C3BFF] to-[#00DDF1] rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
            />
          </div>
          <span className="text-xs text-[#47516D] dark:text-[#B9C4DE] font-semibold block">
            {formatMetricValue(goal.currentValue)} / {formatMetricValue(goal.target)}
          </span>
        </div>

        <div className="zn-app-card p-5 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
            Target
          </span>
          <p className="zn-app-heading text-2xl font-bold text-[#111735] dark:text-white mt-2">
            {formatMetricValue(goal.target)}
          </p>
          <span className="text-xs text-[#47516D] dark:text-[#B9C4DE]">{goal.metric}</span>
        </div>

        <div className="zn-app-card p-5 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
            Baseline
          </span>
          <p className="zn-app-heading text-2xl font-bold text-[#111735] dark:text-white mt-2">
            {formatMetricValue(goal.baseline)}
          </p>
          <span className="text-xs text-[#47516D] dark:text-[#B9C4DE]">Starting value</span>
        </div>

        <div className="zn-app-card p-5 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
            Target Date
          </span>
          <p className="zn-app-heading text-base sm:text-lg font-bold text-[#111735] dark:text-white mt-2">
            {new Date(goal.deadline).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
          <span className="text-xs text-[#0099AD] dark:text-[#00DDF1] font-semibold">
            ({daysRemaining} days left)
          </span>
        </div>

        <div className="zn-app-card p-5 flex flex-col justify-between sm:col-span-2 lg:col-span-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
            Days behind pace
          </span>
          <p
            className={`zn-app-heading text-xl font-bold mt-2 ${
              isBehind ? 'text-red-500' : 'text-[#0099AD] dark:text-[#00DDF1]'
            }`}
          >
            {goal.pace}
          </p>
          <span
            className={`text-xs font-semibold ${
              isBehind ? 'text-red-500' : 'text-[#0099AD] dark:text-[#00DDF1]'
            }`}
          >
            ● {goal.status}
          </span>
        </div>
      </div>

      {/* Scrollable 6-Tab Bar */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none" role="tablist" aria-label="Goal sections">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'activities', label: `Linked Activities (${activities.length})` },
            { id: 'deepwork', label: `Linked Deep Work (${deepWorkSessions.length})` },
            { id: 'history', label: 'Progress History' },
            { id: 'updates', label: 'Updates' },
            { id: 'insight', label: 'AI Insight' },
          ] as { id: GoalTab; label: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                active
                  ? 'zn-app-btn-primary text-white shadow-sm'
                  : 'bg-white/80 dark:bg-[#151B38]/80 text-[#47516D] dark:text-[#B9C4DE] border border-[#6C3BFF]/15 dark:border-white/10 hover:border-[#6C3BFF]/40'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'overview' && (
            <>
              {/* Progress Timeline */}
              <div className="zn-app-card p-6 space-y-4">
                <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#111735] dark:text-white">
                  Progress Timeline
                </h2>

                <GoalProgressChart timeline={timeline} />
              </div>

              {/* Goal Details Parameters */}
              <div className="zn-app-card p-6 space-y-4">
                <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#111735] dark:text-white">
                  Goal Details
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
                  <div>
                    <p className="text-[11px] text-[#47516D] dark:text-[#B9C4DE] font-bold uppercase">
                      Level
                    </p>
                    <p className="font-semibold text-[#111735] dark:text-white mt-0.5">
                      {goalLevelLabels[goal.level]}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#47516D] dark:text-[#B9C4DE] font-bold uppercase">
                      Metric
                    </p>
                    <p className="font-semibold text-[#111735] dark:text-white mt-0.5">
                      {goal.metric}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#47516D] dark:text-[#B9C4DE] font-bold uppercase">
                      Baseline
                    </p>
                    <p className="font-semibold text-[#111735] dark:text-white mt-0.5">
                      {formatMetricValue(goal.baseline)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#47516D] dark:text-[#B9C4DE] font-bold uppercase">
                      Target
                    </p>
                    <p className="font-semibold text-[#111735] dark:text-white mt-0.5">
                      {formatMetricValue(goal.target)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#47516D] dark:text-[#B9C4DE] font-bold uppercase">
                      Target Date
                    </p>
                    <p className="font-semibold text-[#111735] dark:text-white mt-0.5">
                      {new Date(goal.deadline).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#47516D] dark:text-[#B9C4DE] font-bold uppercase">
                      Created On
                    </p>
                    <p className="font-semibold text-[#111735] dark:text-white mt-0.5">
                      {new Date(goal.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'activities' && (
            <div className="zn-app-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#111735] dark:text-white">
                  Linked Focus Activities
                </h2>
                <Link
                  href="/activities"
                  className="text-xs font-bold text-[#6C3BFF] dark:text-[#00DDF1] hover:underline"
                >
                  Open Activities &rarr;
                </Link>
              </div>
              {activities.length > 0 ? (
                <div className="space-y-3">
                  {activities.map((item: { title: string; category: string }, i: number) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-3 px-4 rounded-xl border border-[#6C3BFF]/15 dark:border-white/10 bg-[#F7F8FF] dark:bg-[#090D20]/60"
                    >
                      <div className="flex items-center gap-2.5">
                        <CheckCircle size={16} className="text-[#0099AD] dark:text-[#00DDF1]" />
                        <span className="text-xs sm:text-sm font-semibold text-[#111735] dark:text-white">
                          {item.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#6C3BFF]/12 text-[#6C3BFF] dark:text-[#8A65F7]">
                        {item.category}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] italic py-8 text-center">
                  No activities currently linked to this goal.
                </p>
              )}
            </div>
          )}

          {activeTab === 'deepwork' && (
            <div className="zn-app-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#111735] dark:text-white">
                  Linked Deep Work Sessions
                </h2>
                <Link
                  href="/deep-work"
                  className="text-xs font-bold text-[#6C3BFF] dark:text-[#00DDF1] hover:underline"
                >
                  Open Deep Work &rarr;
                </Link>
              </div>
              {deepWorkSessions.length > 0 ? (
                <div className="space-y-3">
                  {deepWorkSessions.map(
                    (
                      item: {
                        output?: string
                        startTime: string
                        durationMinutes: number
                        deepWorkScore: number
                      },
                      i: number
                    ) => (
                      <div
                        key={i}
                        className="flex items-center justify-between py-3.5 px-4 rounded-xl border border-[#6C3BFF]/15 dark:border-white/10 bg-[#F7F8FF] dark:bg-[#090D20]/60 text-xs sm:text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <Clock size={16} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
                          <div>
                            <p className="font-semibold text-[#111735] dark:text-white">
                              {item.output || 'Focus Session'}
                            </p>
                            <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] mt-0.5">
                              {new Date(item.startTime).toLocaleDateString()} •{' '}
                              {item.durationMinutes} mins
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#6C3BFF] dark:text-[#00DDF1]">
                          Score: {item.deepWorkScore}/15
                        </span>
                      </div>
                    )
                  )}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] italic py-8 text-center">
                  No Deep Work sessions linked to this goal.
                </p>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="zn-app-card p-6 space-y-4">
              <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#111735] dark:text-white">
                Progress History Logs
              </h2>
              {timeline.length > 0 ? (
                <div className="divide-y divide-[#6C3BFF]/10 dark:divide-white/10">
                  {timeline.slice().reverse().map((point, index) => (
                    <div key={point.id ?? index} className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm">
                      <span className="text-[#47516D] dark:text-[#B9C4DE]">
                        {point.date}{point.source ? ' · ' + point.source : ''}
                      </span>
                      <span className="font-bold text-[#111735] dark:text-white">
                        {formatMetricValue(point.value)} ({point.progress}%)
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] italic py-8 text-center">
                  No progress history recorded yet.
                </p>
              )}
            </div>
          )}

          {activeTab === 'updates' && (
            <div className="zn-app-card p-6 space-y-4">
              <h2 className="zn-app-heading text-sm font-bold uppercase tracking-wider text-[#111735] dark:text-white">
                Recent Updates
              </h2>
              {recentUpdates.length > 0 ? (
                <div className="space-y-3">
                  {recentUpdates.map(
                    (upd: { date: string; title: string; type: string }, i: number) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 text-xs sm:text-sm border-b border-[#6C3BFF]/10 dark:border-white/10 pb-3 last:border-0"
                      >
                        <span className="text-[11px] font-semibold text-[#6C3BFF] dark:text-[#00DDF1] bg-[#6C3BFF]/10 dark:bg-[#00DDF1]/12 px-2.5 py-1 rounded-lg shrink-0">
                          {upd.date}
                        </span>
                        <div>
                          <p className="font-bold text-[#111735] dark:text-white">{upd.title}</p>
                          <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] mt-0.5">
                            {upd.type} Event Linked
                          </p>
                        </div>
                      </div>
                    )
                  )}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] italic py-8 text-center">
                  No update logs recorded.
                </p>
              )}
            </div>
          )}

          {activeTab === 'insight' && (
            <div className="zn-app-card-neon p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6C3BFF] to-[#00DDF1] text-white flex items-center justify-center shadow-sm">
                  <Sparkles size={18} />
                </span>
                <h2 className="zn-app-heading text-base font-bold text-[#111735] dark:text-white uppercase tracking-wider">
                  AI Goal Insight
                </h2>
              </div>
              {aiInsight ? (
                <p className="text-sm sm:text-base leading-relaxed text-[#111735] dark:text-[#F8FAFF]">
                  {aiInsight}
                </p>
              ) : (
                <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] italic">
                  No AI insight has been generated for this goal yet.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar Column */}
        <div className="space-y-5">
          {activeTab !== 'insight' && (
            <div className="zn-app-card-neon p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
                <h3 className="zn-app-heading text-xs font-bold text-[#111735] dark:text-white uppercase tracking-wider">
                  AI Goal Insight
                </h3>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[#47516D] dark:text-[#B9C4DE]">
                {aiInsight || 'No AI insight available for this goal yet.'}
              </p>
            </div>
          )}

          <div className="zn-app-card p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-[#6C3BFF]/10 dark:border-white/10 pb-2.5">
              <ListTodo size={15} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
              <h3 className="zn-app-heading text-xs font-bold text-[#111735] dark:text-white uppercase tracking-wider">
                Next Actions
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#111735] dark:text-white font-semibold leading-relaxed">
              {goal.nextAction || 'Identify execution strategy.'}
            </p>
          </div>

          <div className="zn-app-card p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-[#6C3BFF]/10 dark:border-white/10 pb-2.5">
              <TrendingUp size={15} className="text-[#0099AD] dark:text-[#00DDF1]" />
              <h3 className="zn-app-heading text-xs font-bold text-[#111735] dark:text-white uppercase tracking-wider">
                Goal Health
              </h3>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-[#47516D] dark:text-[#B9C4DE]">Progress vs Plan</span>
                <span
                  className={`font-bold ${
                    isBehind ? 'text-red-500' : 'text-[#0099AD] dark:text-[#00DDF1]'
                  }`}
                >
                  {goal.pace}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#47516D] dark:text-[#B9C4DE]">Risk of Missing Target</span>
                <span
                  className={`font-bold ${
                    goal.status === 'Behind Schedule' || goal.status === 'Overdue'
                      ? 'text-red-500'
                      : goal.status === 'At Risk'
                        ? 'text-amber-500'
                        : 'text-[#0099AD] dark:text-[#00DDF1]'
                  }`}
                >
                  {goal.status === 'Behind Schedule' || goal.status === 'Overdue'
                    ? 'High'
                    : goal.status === 'At Risk'
                      ? 'Medium'
                      : 'Low'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={progressOpen}
        onClose={() => { if (!progressMutation.isPending) setProgressOpen(false) }}
        title="Update Progress"
      >
        <form className="space-y-4" onSubmit={saveProgress}>
          <div className="space-y-1.5">
            <label htmlFor="goal-current-value" className="block text-xs font-semibold text-[#47516D] dark:text-[#B9C4DE]">
              Current value ({goal.metric})
            </label>
            <input
              id="goal-current-value"
              type="number"
              step="any"
              required
              value={progressValue}
              onChange={(event) => setProgressValue(event.target.value)}
              disabled={progressMutation.isPending}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
            />
          </div>
          {progressMutation.isError && (
            <p role="alert" className="text-sm text-red-700 dark:text-red-300">
              {goalErrorMessage(progressMutation.error, 'Could not update progress. Try again.')}
            </p>
          )}
          <div className="flex justify-end gap-3 pt-3">
            <button type="button" disabled={progressMutation.isPending} onClick={() => setProgressOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#6C3BFF]/20 dark:border-white/15 text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" disabled={!canSaveProgress || progressMutation.isPending}
              className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50">
              {progressMutation.isPending ? 'Saving…' : 'Save Progress'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Archive Confirmation Modal */}
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Archive Goal">
        <div className="space-y-5">
          <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
            Are you sure you want to archive this goal? This action will set its status to Archived
            and remove it from active boards.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDeleteOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#6C3BFF]/20 dark:border-white/15 text-[#111735] dark:text-white text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleArchive}
              disabled={archiveMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {archiveMutation.isPending ? 'Archiving...' : 'Archive'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
