'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { useGoal, useUpdateGoalMutation } from '@/hooks/useGoals'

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
  const [status, setStatus] = useState('Active')

  useEffect(() => {
    if (goalQuery.data) {
      const g = goalQuery.data
      setTitle(g.title)
      setMetric(g.metric)
      setBaseline(String(g.baseline))
      setTarget(String(g.target))
      setNextAction(g.nextAction || '')
      setStatus(g.status)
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
          nextAction: nextAction || undefined,
          status,
        },
      })
      router.push(`/goals/detail/?id=${id}`)
    } catch (err) {
      console.error(err)
    }
  }

  if (goalQuery.isLoading) {
    return (
      <div className="zn-app-card p-12 max-w-2xl flex flex-col items-center justify-center min-h-[300px]">
        <div className="w-8 h-8 border-4 border-[#6C3BFF]/20 border-t-[#6C3BFF] rounded-full animate-spin" />
        <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] font-bold mt-4 uppercase tracking-wider">
          Loading configurations...
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl pb-16">
      <Link
        href={`/goals/detail/?id=${id}`}
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
      >
        <ArrowLeft size={15} /> Back to Goal
      </Link>

      <div className="zn-app-card p-6 sm:p-8 space-y-6">
        <div>
          <h1
            className="zn-app-heading font-bold text-[#111735] dark:text-white leading-tight"
            style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.1rem)' }}
          >
            Edit Goal Parameters
          </h1>
          <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] mt-1">
            Amend focus parameters, update baseline coordinates, and modify status.
          </p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
                Baseline Value
              </label>
              <input
                type="number"
                value={baseline}
                onChange={(e) => setBaseline(e.target.value)}
                disabled={updateMutation.isPending}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
                Target Value
              </label>
              <input
                type="number"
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
                Deadline Date
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                disabled={updateMutation.isPending}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={updateMutation.isPending}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              >
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
              Next Action (Hint)
            </label>
            <input
              value={nextAction}
              onChange={(e) => setNextAction(e.target.value)}
              disabled={updateMutation.isPending}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#6C3BFF]/10 dark:border-white/10 mt-6">
            <button
              type="button"
              onClick={() => router.push(`/goals/detail/?id=${id}`)}
              className="px-4 py-2.5 rounded-xl border border-[#6C3BFF]/20 dark:border-white/15 text-[#111735] dark:text-white text-xs font-semibold"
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
