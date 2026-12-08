'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { useGoal, useUpdateGoalMutation } from '@/hooks/useGoals'
import { goalErrorMessage, goalLevelLabels, goalLevels, type GoalLevel } from '@/services/goal-service'

export default function GoalEdit() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const id = (params?.id as string) || (searchParams?.get('id') as string)

  const goalQuery = useGoal(id)
  const updateMutation = useUpdateGoalMutation()

  const [title, setTitle] = useState('')
  const [metric, setMetric] = useState('')
  const [baseline, setBaseline] = useState('')
  const [target, setTarget] = useState('')
  const [deadline, setDeadline] = useState('')
  const [nextAction, setNextAction] = useState('')
  const [level, setLevel] = useState<GoalLevel>('Quarterly')

  useEffect(() => {
    if (goalQuery.data) {
      const g = goalQuery.data
      setTitle(g.title)
      setMetric(g.metric)
      setBaseline(String(g.baseline))
      setTarget(String(g.target))
      setNextAction(g.nextAction || '')
      setLevel(g.level)
      try {
        setDeadline(new Date(g.deadline).toISOString().split('T')[0])
      } catch {
        setDeadline('')
      }
    }
  }, [goalQuery.data])

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await updateMutation.mutateAsync({
        id,
        data: {
          title,
          metric,
          baseline: Number(baseline),
          target: Number(target),
          deadline: new Date(deadline).toISOString(),
          nextAction,
          level,
        },
      })
      router.push(`/goals/detail/?id=${id}`)
    } catch {
      // Keep the edited values in the form so the user can retry.
    }
  }

  if (goalQuery.isLoading) {
    return (
      <div className="zn-app-card p-12 max-w-2xl flex flex-col items-center justify-center min-h-[300px]">
        <div className="w-8 h-8 border-4 border-[#2563d9]/20 border-t-[#2563d9] rounded-full animate-spin" />
        <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] font-bold mt-4 uppercase tracking-wider">
          Loading configurations...
        </p>
      </div>
    )
  }

  if (!goalQuery.data) {
    return (
      <div className="zn-app-card space-y-3 p-6">
        <p role="alert" className="text-sm text-[#425b76] dark:text-[#b5c9e2]">Could not load this goal.</p>
        <Link href="/goals" className="text-sm font-semibold underline">Back to Goals</Link>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl pb-16">
      <Link
        href={`/goals/detail/?id=${id}`}
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#425b76] dark:text-[#b5c9e2] hover:text-[#2563d9] dark:hover:text-[#36d7ff] transition-colors"
      >
        <ArrowLeft size={15} /> Back to Goal
      </Link>

      <div className="zn-app-card zn-edit-surface p-6 sm:p-8 space-y-6">
        <div>
          <h1
            className="zn-app-heading font-bold text-[#12233b] dark:text-white leading-tight"
            style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.1rem)' }}
          >
            Edit Goal Parameters
          </h1>
          <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-1">
            Update the goal level, metric, target, and deadline.
          </p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
              Goal Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={updateMutation.isPending}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                Baseline Value
              </label>
              <input
                type="number"
                step="any"
                value={baseline}
                onChange={(e) => setBaseline(e.target.value)}
                disabled={updateMutation.isPending}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                Target Value
              </label>
              <input
                type="number"
                step="any"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                disabled={updateMutation.isPending}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                Metric Unit
              </label>
              <input
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
                disabled={updateMutation.isPending}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                required
                placeholder="e.g. %, hours, INR"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                Deadline Date
              </label>
              <input
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                disabled={updateMutation.isPending}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="goal-edit-level" className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                Level
              </label>
              <select
                id="goal-edit-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as GoalLevel)}
                disabled={updateMutation.isPending}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              >
                {goalLevels.map((option) => <option key={option} value={option}>{goalLevelLabels[option]}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
              Next Action (Hint)
            </label>
            <input
              value={nextAction}
              onChange={(e) => setNextAction(e.target.value)}
              disabled={updateMutation.isPending}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
            />
          </div>

          {updateMutation.isError && (
            <p role="alert" className="text-sm text-red-700 dark:text-red-300">
              {goalErrorMessage(updateMutation.error, 'Could not save changes. Try again.')}
            </p>
          )}
          <div className="flex justify-end gap-3 pt-4 border-t border-[#2563d9]/10 dark:border-white/10 mt-6">
            <button
              type="button"
              onClick={() => router.push(`/goals/detail/?id=${id}`)}
              className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
