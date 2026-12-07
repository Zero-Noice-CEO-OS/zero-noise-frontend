'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Plus, Target, Calendar, CheckCircle2, AlertTriangle, Layers, ArrowRight } from 'lucide-react'
import Modal from '@/components/Modal'
import { useGoals, useCreateGoalMutation } from '@/hooks/useGoals'
import { subscriptionService } from '@/services/subscription-service'
import { goalErrorMessage, goalLevelLabels, goalLevels, type GoalLevel } from '@/services/goal-service'

export default function Goals() {
  const router = useRouter()
  const prefersReduced = useReducedMotion()
  const [createOpen, setCreateOpen] = useState(false)
  const [activeLevel, setActiveLevel] = useState<GoalLevel | 'All'>('All')

  // Form Fields States
  const [title, setTitle] = useState('')
  const [level, setLevel] = useState<GoalLevel>('Quarterly')
  const [metric, setMetric] = useState('')
  const [baseline, setBaseline] = useState<number>(0)
  const [target, setTarget] = useState<number>(100)
  const [deadline, setDeadline] = useState('')
  const [nextAction, setNextAction] = useState('')

  const queryParams = {
    page: 1,
    limit: 50,
    level: activeLevel !== 'All' ? activeLevel : undefined,
  }

  const goalsQuery = useGoals(queryParams)
  const createMutation = useCreateGoalMutation()

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createMutation.mutateAsync({
        title,
        level,
        metric,
        baseline: Number(baseline),
        target: Number(target),
        deadline: new Date(deadline).toISOString(),
        nextAction: nextAction || undefined,
      })
      setCreateOpen(false)
      setTitle('')
      setMetric('')
      setBaseline(0)
      setTarget(100)
      setDeadline('')
      setNextAction('')
    } catch (err) {
      console.error(err)
    }
  }

  const formatDeadline = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return 'N/A'
    }
  }

  const goals = goalsQuery.data?.data || []

  const totalGoals = goals.length
  const onTrackCount = goals.filter((g) => g.status === 'On Track').length
  const atRiskCount = goals.filter(
    (g) => g.status === 'At Risk' || g.status === 'Behind Schedule' || g.status === 'Overdue'
  ).length
  const completedCount = goals.filter((g) => g.status === 'Completed').length

  const handleNewGoalClick = async () => {
    try {
      const sub = await subscriptionService.getDetails()
      const isFree =
        sub.subscription?.plan === 'Free Tier' ||
        sub.subscription?.plan === 'Free' ||
        !sub.subscription
      if (isFree && goals.length >= 5) {
        alert(
          'Goal Limit Reached! Free plans are limited to maximum 5 active goals. Please upgrade your plan in settings to create unlimited goals.'
        )
        router.push('/settings?tab=subscription')
        return
      }
      createMutation.reset()
      setCreateOpen(true)
    } catch (e) {
      console.error(e)
      createMutation.reset()
      setCreateOpen(true)
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      {/* Header Banner */}
      <div className="zn-app-card p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 w-48 h-48 rounded-full bg-[#6C3BFF]/14 blur-3xl"
        />
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6C3BFF] to-[#00DDF1] text-white flex items-center justify-center shadow-md shrink-0">
            <Target size={22} />
          </div>
          <div>
            <h1
              className="zn-app-heading font-bold text-[#111735] dark:text-[#F8FAFF] leading-tight"
              style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)' }}
            >
              Goals Tracker
            </h1>
            <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] mt-0.5">
              Audit multi-layered goals, from long-term vision to daily actions.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleNewGoalClick}
          className="relative z-10 px-5 py-2.5 zn-app-btn-primary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-md"
        >
          <Plus size={16} /> New Goal
        </button>
      </div>

      {/* Real Goal Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="zn-app-card p-4 sm:p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#6C3BFF]/12 text-[#6C3BFF] dark:text-[#8A65F7] flex items-center justify-center shrink-0">
            <Layers size={18} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
              Total Goals
            </p>
            <p className="zn-app-heading text-xl sm:text-2xl font-bold text-[#111735] dark:text-white">
              {totalGoals}
            </p>
          </div>
        </div>

        <div className="zn-app-card p-4 sm:p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#00DDF1]/12 text-[#0099AD] dark:text-[#00DDF1] flex items-center justify-center shrink-0">
            <Target size={18} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
              On Track
            </p>
            <p className="zn-app-heading text-xl sm:text-2xl font-bold text-[#0099AD] dark:text-[#00DDF1]">
              {onTrackCount}
            </p>
          </div>
        </div>

        <div className="zn-app-card p-4 sm:p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertTriangle size={18} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
              At Risk / Behind
            </p>
            <p className="zn-app-heading text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400">
              {atRiskCount}
            </p>
          </div>
        </div>

        <div className="zn-app-card p-4 sm:p-5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
              Completed
            </p>
            <p className="zn-app-heading text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {completedCount}
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter goals by level">
        {(['All', ...goalLevels] as const).map((lvl) => {
          const active = activeLevel === lvl
          return (
            <button
              key={lvl}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveLevel(lvl)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                active
                  ? 'zn-app-btn-primary text-white shadow-sm'
                  : 'bg-white/80 dark:bg-[#151B38]/80 text-[#47516D] dark:text-[#B9C4DE] border border-[#6C3BFF]/15 dark:border-white/10 hover:border-[#6C3BFF]/40 dark:hover:border-[#00DDF1]/40'
              }`}
            >
              {lvl === 'All' ? lvl : goalLevelLabels[lvl]}
            </button>
          )
        })}
      </div>

      {/* Goal Cards Grid */}
      {goalsQuery.isLoading ? (
        <div className="zn-app-card p-12 flex flex-col items-center justify-center min-h-[280px]">
          <div className="w-8 h-8 border-4 border-[#6C3BFF]/20 border-t-[#6C3BFF] rounded-full animate-spin" />
          <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] font-bold mt-4 uppercase tracking-wider">
            Syncing goals board...
          </p>
        </div>
      ) : goalsQuery.isError ? (
        <div className="zn-app-card space-y-3 p-8 text-center">
          <p role="alert" className="text-sm text-[#47516D] dark:text-[#B9C4DE]">Could not load goals.</p>
          <button type="button" className="zn-app-btn-primary px-4 py-2 text-xs font-semibold" onClick={() => void goalsQuery.refetch()}>
            Try again
          </button>
        </div>
      ) : goals.length === 0 ? (
        <div className="zn-app-card p-12 text-center space-y-4">
          <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] font-medium">
            No goals found under this layer. Create one to begin focus loops.
          </p>
          <button
            type="button"
            onClick={handleNewGoalClick}
            className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus size={15} /> Create Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {goals.map((goal) => {
              const displayProgress = Math.min(100, Math.max(0, Math.round(goal.progress)))
              const isHealthy = goal.status === 'Completed' || goal.status === 'On Track'
              const isWarning = goal.status === 'At Risk'
              return (
                <Link key={goal.id} href={`/goals/detail/?id=${goal.id}`} className="block h-full">
                  <motion.div
                    layout={!prefersReduced}
                    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
                    whileHover={prefersReduced ? undefined : { y: -3 }}
                    className="zn-app-card zn-app-card-interactive p-6 flex flex-col justify-between h-full gap-5 group"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border bg-[#6C3BFF]/10 text-[#6C3BFF] dark:text-[#8A65F7] border-[#6C3BFF]/25">
                          {goalLevelLabels[goal.level]}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            isHealthy
                              ? 'bg-[#00DDF1]/12 text-[#0099AD] dark:text-[#00DDF1] border-[#00DDF1]/30'
                              : isWarning
                                ? 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25'
                                : 'bg-red-500/12 text-red-600 dark:text-red-400 border-red-500/25'
                          }`}
                        >
                          {goal.status}
                        </span>
                      </div>

                      <h3 className="zn-app-heading text-lg font-bold text-[#111735] dark:text-white group-hover:text-[#6C3BFF] dark:group-hover:text-[#00DDF1] transition-colors leading-snug">
                        {goal.title}
                      </h3>

                      {goal.nextAction && (
                        <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] flex items-center gap-1.5">
                          <Target size={13} className="text-[#6C3BFF] dark:text-[#00DDF1] shrink-0" />
                          <span>
                            Next:{' '}
                            <strong className="text-[#111735] dark:text-white font-semibold">
                              {goal.nextAction}
                            </strong>
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="space-y-4 pt-2 border-t border-[#6C3BFF]/10 dark:border-white/10">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-[#47516D] dark:text-[#B9C4DE]">
                            {goal.currentValue?.toLocaleString?.() ?? goal.currentValue} /{' '}
                            {goal.target?.toLocaleString?.() ?? goal.target} {goal.metric}
                          </span>
                          <span className="zn-app-heading font-bold text-[#6C3BFF] dark:text-[#00DDF1]">
                            {displayProgress}%
                          </span>
                        </div>
                        <div className="h-2.5 bg-[#EDF1FF] dark:bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#6C3BFF] via-[#5265F5] to-[#00DDF1] rounded-full transition-all duration-500"
                            style={{ width: `${displayProgress}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 text-[#47516D] dark:text-[#B9C4DE] font-semibold">
                          <Calendar size={13} /> {formatDeadline(goal.deadline)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-[#6C3BFF] dark:text-[#00DDF1] group-hover:gap-2 transition-all">
                          View Details <ArrowRight size={13} />
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              )
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Create Goal Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Goal">
        <form className="space-y-4 max-h-[75vh] overflow-y-auto pr-1" onSubmit={handleCreate}>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
              Title
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              placeholder="Goal title"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
                Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as GoalLevel)}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              >
                {goalLevels.map((option) => <option key={option} value={option}>{goalLevelLabels[option]}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
                Metric
              </label>
              <input
                required
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                placeholder="e.g., hours, count, dollars"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
                Baseline
              </label>
              <input
                required
                type="number"
                step="any"
                value={baseline}
                onChange={(e) => setBaseline(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
                Target
              </label>
              <input
                required
                type="number"
                step="any"
                value={target}
                onChange={(e) => setTarget(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
              Next Action (Hint)
            </label>
            <input
              value={nextAction}
              onChange={(e) => setNextAction(e.target.value)}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              placeholder="e.g. Schedule meeting"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
              Deadline
            </label>
            <input
              required
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
            />
          </div>

          {createMutation.isError && (
            <p role="alert" className="text-sm text-red-700 dark:text-red-300">
              {goalErrorMessage(createMutation.error, 'Could not create this goal. Try again.')}
            </p>
          )}
          <div className="flex justify-end gap-3 pt-4 border-t border-[#6C3BFF]/10 dark:border-white/10 mt-6">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#6C3BFF]/20 dark:border-white/15 text-[#111735] dark:text-white text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
            >
              {createMutation.isPending ? 'Creating...' : 'Create Goal'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
