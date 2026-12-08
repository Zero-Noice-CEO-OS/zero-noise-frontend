'use client'

import WorkspaceCategoryBreakdown from '@/components/WorkspaceCategoryBreakdown'

import FormError from '@/components/FormError'
import { formError } from '@/services/form-error'

import { useState } from 'react'
import { Plus, Pencil, Trash2, Calendar, Clock, Star, Search, BarChart3, Layers, Target } from 'lucide-react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import Modal from '@/components/Modal'
import WorkspaceBars from '@/components/WorkspaceBars'
import ActivityCategoryFields from '@/components/ActivityCategoryFields'
import { VALUE_SCORE, type Activity, type ActivityCategory } from '@/services/activity-service'
import {
  useActivities,
  useCreateActivityMutation,
  useUpdateActivityMutation,
  useDeleteActivityMutation,
  useActivitySummary,
} from '@/hooks/useActivities'
import { useGoals } from '@/hooks/useGoals'
import NoiseAlert from '@/components/NoiseAlert'

const categoryColors: Record<string, string> = {
  Build: 'bg-[#2563d9]/12 text-[#2563d9] dark:text-[#72a7ff] border-[#2563d9]/25',
  Sell: 'bg-[#4f7cff]/12 text-[#4f7cff] dark:text-[#7B8CFF] border-[#4f7cff]/25',
  Lead: 'bg-[#36d7ff]/14 text-[#087b94] dark:text-[#36d7ff] border-[#36d7ff]/30',
  Learn: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  Maintain: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25',
  Waste: 'bg-red-500/12 text-red-600 dark:text-red-400 border-red-500/25',
}

export default function Activities() {
  const prefersReduced = useReducedMotion()
  const [saveError, setSaveError] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null)

  // Filter & Search states
  const [filter, setFilter] = useState('All')
  const [timeFilter, setTimeFilter] = useState('All')
  const [sortBy, setSortBy] = useState('Newest')
  const [searchVal, setSearchVal] = useState('')
  const [page, setPage] = useState(1)

  // Form Fields States
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<ActivityCategory | ''>('')
  const [duration, setDuration] = useState<number>(60)
  const [valueScore, setValueScore] = useState<number>(VALUE_SCORE.default)
  const [goalId, setGoalId] = useState<string | null>(null)

  const getDateRange = () => {
    if (timeFilter === 'All') return { from: undefined, to: undefined }
    const now = new Date()
    const fromDate = new Date()
    if (timeFilter === 'Today') {
      fromDate.setHours(0, 0, 0, 0)
    } else if (timeFilter === 'This Week') {
      const day = fromDate.getDay()
      fromDate.setDate(fromDate.getDate() - day)
      fromDate.setHours(0, 0, 0, 0)
    } else if (timeFilter === 'This Month') {
      fromDate.setDate(1)
      fromDate.setHours(0, 0, 0, 0)
    }
    return { from: fromDate.toISOString(), to: now.toISOString() }
  }

  const { from, to } = getDateRange()

  const getSortParams = () => {
    switch (sortBy) {
      case 'Oldest':
        return { sortBy: 'startedAt', order: 'asc' as const }
      case 'Highest Value':
        return { sortBy: 'valueScore', order: 'desc' as const }
      case 'Longest Duration':
        return { sortBy: 'durationMinutes', order: 'desc' as const }
      case 'Newest':
      default:
        return { sortBy: 'startedAt', order: 'desc' as const }
    }
  }

  const sortParams = getSortParams()

  const queryParams = {
    page,
    limit: 10,
    category: filter !== 'All' && filter !== 'Completed' && filter !== 'Pending' ? filter : undefined,
    from,
    to,
    searchQuery: searchVal ? searchVal : undefined,
    ...sortParams,
  }
  const activitiesQuery = useActivities(queryParams)
  const summaryQuery = useActivitySummary({ from, to })
  const { data: goalsData } = useGoals({ status: 'Active' })

  const createMutation = useCreateActivityMutation()
  const updateMutation = useUpdateActivityMutation()
  const deleteMutation = useDeleteActivityMutation()

  const handleOpenAdd = () => {
    setTitle('')
    setDescription('')
    setCategory('')
    setDuration(60)
    setValueScore(VALUE_SCORE.default)
    setGoalId(null)
    setSaveError('')
    setAddOpen(true)
  }

  const handleOpenEdit = (act: Activity) => {
    setSelectedActivityId(act.id)
    setTitle(act.title)
    setDescription(act.description ?? '')
    setCategory(act.category)
    setDuration(act.durationMinutes)
    setValueScore(act.valueScore)
    setGoalId(act.goalId || null)
    setSaveError('')
    setEditOpen(true)
  }

  const handleOpenDelete = (id: string) => {
    setSelectedActivityId(id)
    setDeleteOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaveError('')
    try {
      if (editOpen && selectedActivityId) {
        await updateMutation.mutateAsync({
          id: selectedActivityId,
          data: { title, description, category: category || undefined, durationMinutes: Number(duration), valueScore, goalId },
        })
        setEditOpen(false)
      } else {
        await createMutation.mutateAsync({
          title,
          description,
          category: category || undefined,
          durationMinutes: Number(duration),
          valueScore,
          goalId,
        })
        setAddOpen(false)
      }
    } catch (err) {
      setSaveError(formError(err, 'Could not save this activity. Your changes are still here. Try again.'))
    }
  }

  const handleDelete = async () => {
    if (selectedActivityId) {
      try {
        await deleteMutation.mutateAsync(selectedActivityId)
        setDeleteOpen(false)
      } catch (err) {
        console.error(err)
      }
    }
  }

  const formatTime = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return '12:00 PM'
    }
  }

  const activities = activitiesQuery.data?.data || []
  const summary = summaryQuery.data

  return (
    <div className="space-y-6 sm:space-y-8 pb-20 relative">
      {/* Header Banner */}
      <div className="zn-app-card zn-page-masthead p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 w-48 h-48 rounded-full bg-[#2563d9]/14 blur-3xl"
        />
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563d9] to-[#36d7ff] text-white flex items-center justify-center shadow-md shrink-0">
            <BarChart3 size={22} />
          </div>
          <div>
            <h1
              className="zn-app-heading font-bold text-[#12233b] dark:text-[#f4f9ff] leading-tight"
              style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)' }}
            >
              Activities Log
            </h1>
            <p className="text-xs sm:text-sm text-[#425b76] dark:text-[#b5c9e2] mt-0.5">
              Audit, log, and analyze your day-to-day focus slots.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="relative z-10 px-5 py-2.5 zn-app-btn-primary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-md"
        >
          <Plus size={16} /> Add Activity
        </button>
      </div>

      {summary && (
        <dl className="zn-activity-metrics">
          <div className="zn-app-card"><dt>Total Hours</dt><dd>{Math.round(summary.totalDurationMinutes / 6) / 10}h</dd></div>
          <div className="zn-app-card"><dt>Average Value Score</dt><dd>{summary.averageValueScore}</dd></div>
          <div className="zn-app-card"><dt>Noise Alerts</dt><dd>{summary.noiseAlertsCount}</dd></div>
        </dl>
      )}

      {/* Analytics Widgets */}
      <div className="zn-activity-overview">
        {/* Weekly Output Chart */}
        <div className="zn-app-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="zn-app-heading text-sm sm:text-base font-bold text-[#12233b] dark:text-white flex items-center gap-2">
              <Calendar size={16} className="text-[#2563d9] dark:text-[#36d7ff]" />
              Weekly Output
            </h2>
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-[#425b76] dark:text-[#b5c9e2]">
                {summary
                  ? `Total Hours: ${Math.round(((summary.totalDurationMinutes || 0) / 60) * 10) / 10}h`
                  : 'Total Hours: 0h'}
              </span>
              <Link
                href="/activities/history"
                className="text-xs font-bold text-[#2563d9] dark:text-[#36d7ff] hover:underline"
              >
                View History &rarr;
              </Link>
            </div>
          </div>

          {summary?.weeklyHistory?.length ? (
            <div className="zn-activity-output">
              <WorkspaceBars label="Weekly output" bars={summary.weeklyHistory.map((day) => ({
                key: day.dateStr, label: day.day, detail: day.dateStr, value: day.minutes, future: day.isFuture,
                description: day.isFuture ? 'Future day' : `${Math.round(day.minutes / 6) / 10}h`,
              }))} />
            </div>
          ) : <p className="py-12 text-center text-sm" role="status">{summaryQuery.isLoading ? 'Loading weekly metrics...' : 'No weekly activity to display.'}</p>}
        </div>

        {/* Category Ratio */}
        <div className="zn-app-card p-6 sm:p-7 space-y-5">
          <h2 className="zn-app-heading text-sm sm:text-base font-bold text-[#12233b] dark:text-white flex items-center gap-2">
            <Layers size={16} className="text-[#2563d9] dark:text-[#36d7ff]" />
            Category Ratio
          </h2>
          <WorkspaceCategoryBreakdown allocation={summary?.timeAllocation ?? {}} />
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="zn-app-card zn-activity-filters p-4 sm:p-5 flex flex-wrap items-center gap-3 sm:gap-4">
        <div className="flex-1 min-w-[220px] relative">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#425b76] dark:text-[#b5c9e2]"
          />
          <input
            type="text"
            value={searchVal}
            onChange={(e) => {
              setSearchVal(e.target.value)
              setPage(1)
            }}
            placeholder="Search activities..."
            aria-label="Search activities"
            className="w-full pl-10 pr-4 py-2.5 zn-app-input text-xs sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="act-cat-filter" className="text-[11px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
              Category
            </label>
            <select
              id="act-cat-filter"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value)
                setPage(1)
              }}
              className="px-3 py-2 zn-app-input text-xs font-semibold"
            >
              {['All', 'Build', 'Sell', 'Lead', 'Learn', 'Maintain', 'Waste', 'Completed', 'Pending'].map(
                (cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="act-period-filter" className="text-[11px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
              Period
            </label>
            <select
              id="act-period-filter"
              value={timeFilter}
              onChange={(e) => {
                setTimeFilter(e.target.value)
                setPage(1)
              }}
              className="px-3 py-2 zn-app-input text-xs font-semibold"
            >
              {['All', 'Today', 'This Week', 'This Month'].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="act-sort" className="text-[11px] uppercase font-bold text-[#425b76] dark:text-[#b5c9e2]">
              Sort By
            </label>
            <select
              id="act-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value)
                setPage(1)
              }}
              className="px-3 py-2 zn-app-input text-xs font-semibold"
            >
              {['Newest', 'Oldest', 'Highest Value', 'Longest Duration'].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <section className="zn-app-card zn-activity-ledger" aria-labelledby="activity-history-title">
        <h2 id="activity-history-title" className="zn-app-heading text-lg font-bold">Activity History</h2>
        <NoiseAlert data={summary?.noiseAlerts} />
        {activitiesQuery.isLoading ? (
          <div className="zn-app-card p-12 flex flex-col items-center justify-center min-h-[200px]">
            <div className="w-8 h-8 border-4 border-[#2563d9]/20 border-t-[#2563d9] rounded-full animate-spin" />
            <p className="text-xs text-[#425b76] dark:text-[#b5c9e2] font-bold mt-4 uppercase tracking-wider">
              Syncing activities list...
            </p>
          </div>
        ) : activities.length === 0 ? (
          <div className="zn-app-card p-12 text-center text-sm text-[#425b76] dark:text-[#b5c9e2] font-medium">
            No logged activities found in this filter category.
          </div>
        ) : (
          <>
          <div className="zn-activity-ledger-labels" aria-hidden="true">
            <span>Activity</span><span>Category and goal</span><span>Duration</span><span>Value</span><span>Date &amp; time</span><span>Actions</span>
          </div>
          <AnimatePresence mode="popLayout">
            {activities.map((a, idx) => (
              <motion.div
                layout={!prefersReduced}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
                key={a.id}
                className="zn-activity-ledger-row group"
              >
                <div className="zn-activity-ledger-name">
                  <span className="zn-activity-record-number">{(page - 1) * 10 + idx + 1}</span>
                  <div className="min-w-0">
              <h3 className="zn-app-heading text-base font-bold text-[#12233b] dark:text-white group-hover:text-[#2563d9] dark:group-hover:text-[#36d7ff] transition-colors">
                {a.title}
              </h3>
                    {a.description && <p className="text-xs text-textSecondary mt-1">{a.description}</p>}
                  </div>
                </div>
                <div className="zn-activity-ledger-category">
                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                      categoryColors[a.category] || 'bg-[#2563d9]/10 text-[#2563d9]'
                    }`}
                  >
                    {a.category}
                  </span>
                  {a.goalId &&
                    (() => {
                      const linkedGoal = Array.isArray(goalsData?.data)
                        ? goalsData.data.find((g: { id: string; title: string }) => g.id === a.goalId)
                        : null
                      return (
                        <Link
                          href={`/goals/detail/?id=${a.goalId}`}
                          className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-[#2563d9]/25 bg-[#2563d9]/10 text-[#2563d9] dark:text-[#36d7ff] hover:bg-[#2563d9]/20 transition-colors"
                        >
                          <Target size={10} /> {linkedGoal ? linkedGoal.title : 'Goal'}
                        </Link>
                      )
                    })()}
                </div>
                <span className="zn-activity-ledger-stat"><Clock size={14} aria-hidden="true" /> {a.durationMinutes} min</span>
                <span className="zn-activity-ledger-stat"><Star size={14} aria-hidden="true" /> <span>{a.valueScore}/{VALUE_SCORE.max}<span className="sr-only"> Value</span></span></span>
                <span className="zn-activity-ledger-stat zn-activity-ledger-date"><Calendar size={14} aria-hidden="true" /> <span>{new Date(a.startedAt).toLocaleDateString()}<br />{formatTime(a.startedAt)}</span></span>
                <div className="zn-activity-ledger-actions">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(a)}
                    className="p-2.5 rounded-xl border border-transparent hover:border-[#2563d9]/25 hover:bg-[#2563d9]/8 dark:hover:bg-white/5 text-[#425b76] dark:text-[#b5c9e2] hover:text-[#2563d9] dark:hover:text-[#36d7ff] transition-colors"
                    title="Edit Activity"
                    aria-label={'Edit ' + a.title}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenDelete(a.id)}
                    className="p-2.5 rounded-xl border border-transparent hover:border-red-500/25 hover:bg-red-500/10 text-[#425b76] dark:text-[#b5c9e2] hover:text-red-500 transition-colors"
                    title="Delete Activity"
                    aria-label={'Delete ' + a.title}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          </>
        )}
      </section>

      {/* Pagination */}
      {activitiesQuery.data?.meta && activitiesQuery.data.meta.totalPages > 1 && (
        <div className="flex items-center justify-start sm:justify-end gap-3 sm:pr-16">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            className="px-4 py-2 rounded-xl border border-[#2563d9]/20 dark:border-white/15 bg-white/80 dark:bg-[#102643] text-xs font-semibold text-[#12233b] dark:text-white disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-xs font-bold text-[#425b76] dark:text-[#b5c9e2]">
            Page {page} of {activitiesQuery.data.meta.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= activitiesQuery.data.meta.totalPages}
            onClick={() => setPage((prev) => prev + 1)}
            className="px-4 py-2 rounded-xl border border-[#2563d9]/20 dark:border-white/15 bg-white/80 dark:bg-[#102643] text-xs font-semibold text-[#12233b] dark:text-white disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Floating Add Activity Button */}
      <button
        type="button"
        onClick={handleOpenAdd}
        className="fixed bottom-6 right-6 w-14 h-14 zn-app-btn-primary !rounded-full flex items-center justify-center shadow-xl z-40"
        title="Add Activity"
        aria-label="Add Activity"
      >
        <Plus size={24} />
      </button>

      {/* Add / Edit Activity Modal */}
      <Modal
        open={addOpen || editOpen}
        onClose={() => {
          setAddOpen(false)
          setEditOpen(false)
        }}
        title={editOpen ? 'Edit Activity' : 'Add Activity'}
      >
        <form className="space-y-4" onSubmit={handleSave}>
          <FormError message={saveError} />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
              Title
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              placeholder="Activity name"
            />
          </div>
          <ActivityCategoryFields
            title={title}
            description={description}
            setDescription={setDescription}
            category={category}
            setCategory={setCategory}
            automatic={addOpen}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
              Linked Goal (Optional)
            </label>
            <select
              value={goalId || ''}
              onChange={(e) => setGoalId(e.target.value || null)}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
            >
              <option value="">No Linked Goal</option>
              {Array.isArray(goalsData?.data) &&
                goalsData.data.map((g: { id: string; title: string }) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                Duration (min)
              </label>
              <input
                required
                type="number"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]">
                Value Score ({VALUE_SCORE.min}-{VALUE_SCORE.max})
              </label>
              <input
                required
                type="number"
                value={valueScore}
                onChange={(e) => setValueScore(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                min={VALUE_SCORE.min}
                max={VALUE_SCORE.max}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-[#2563d9]/10 dark:border-white/10 mt-6">
            <button
              type="button"
              onClick={() => {
                setAddOpen(false)
                setEditOpen(false)
              }}
              className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="px-5 py-2.5 zn-app-btn-primary text-xs font-semibold disabled:opacity-50"
            >
              {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save Activity'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete Activity" size="compact" tone="danger">
        <div className="space-y-5">
          <p className="text-sm text-[#425b76] dark:text-[#b5c9e2] leading-relaxed">
            Are you sure you want to delete this activity? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDeleteOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[#2563d9]/20 dark:border-white/15 text-[#12233b] dark:text-white text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
