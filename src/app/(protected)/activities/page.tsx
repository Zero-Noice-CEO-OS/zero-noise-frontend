'use client'

import { useState } from 'react'
import { Plus, Pencil, Trash2, Calendar, Clock, Star, Search, BarChart3, Layers, Target, Sparkles, Check, Loader2 } from 'lucide-react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import Modal from '@/components/Modal'
import {
  useActivities,
  useCreateActivityMutation,
  useUpdateActivityMutation,
  useDeleteActivityMutation,
  useActivitySummary,
  useDebounceAutoCategorize,
} from '@/hooks/useActivities'
import { useGoals } from '@/hooks/useGoals'
import NoiseAlert from '@/components/NoiseAlert'

const categoryColors: Record<string, string> = {
  Build: 'bg-[#6C3BFF]/12 text-[#6C3BFF] dark:text-[#8A65F7] border-[#6C3BFF]/25',
  Sell: 'bg-[#5265F5]/12 text-[#5265F5] dark:text-[#7B8CFF] border-[#5265F5]/25',
  Lead: 'bg-[#00DDF1]/14 text-[#0099AD] dark:text-[#00DDF1] border-[#00DDF1]/30',
  Learn: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  Maintain: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25',
  Waste: 'bg-red-500/12 text-red-600 dark:text-red-400 border-red-500/25',
}

const categoryRatiosColors: Record<string, string> = {
  Build: 'bg-gradient-to-r from-[#6C3BFF] to-[#8A65F7]',
  Sell: 'bg-gradient-to-r from-[#5265F5] to-[#00DDF1]',
  Lead: 'bg-[#00DDF1]',
  Learn: 'bg-emerald-500',
  Maintain: 'bg-amber-500',
  Waste: 'bg-red-500',
}

export default function Activities() {
  const prefersReduced = useReducedMotion()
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
  const [category, setCategory] = useState<'Build' | 'Sell' | 'Lead' | 'Learn' | 'Maintain' | 'Waste'>('Build')
  const [duration, setDuration] = useState<number>(60)
  const [valueScore, setValueScore] = useState<number>(8)
  const [goalId, setGoalId] = useState<string | null>(null)

  // Auto-categorize suggestion
  const autoSuggestion = useDebounceAutoCategorize(title, 400)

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
    setCategory('Build')
    setDuration(60)
    setValueScore(8)
    setGoalId(null)
    setAddOpen(true)
  }

  const handleOpenEdit = (act: {
    id: string
    title: string
    category: 'Build' | 'Sell' | 'Lead' | 'Learn' | 'Maintain' | 'Waste'
    durationMinutes: number
    valueScore: number
    goalId?: string | null
  }) => {
    setSelectedActivityId(act.id)
    setTitle(act.title)
    setCategory(act.category)
    setDuration(act.durationMinutes)
    setValueScore(act.valueScore * 2)
    setGoalId(act.goalId || null)
    setEditOpen(true)
  }

  const handleOpenDelete = (id: string) => {
    setSelectedActivityId(id)
    setDeleteOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editOpen && selectedActivityId) {
        await updateMutation.mutateAsync({
          id: selectedActivityId,
          data: { title, category, durationMinutes: Number(duration), valueScore, goalId },
        })
        setEditOpen(false)
      } else {
        await createMutation.mutateAsync({
          title,
          category,
          durationMinutes: Number(duration),
          valueScore,
          goalId,
        })
        setAddOpen(false)
      }
    } catch (err) {
      console.error(err)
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
      <div className="zn-app-card p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 w-48 h-48 rounded-full bg-[#6C3BFF]/14 blur-3xl"
        />
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6C3BFF] to-[#00DDF1] text-white flex items-center justify-center shadow-md shrink-0">
            <BarChart3 size={22} />
          </div>
          <div>
            <h1
              className="zn-app-heading font-bold text-[#111735] dark:text-[#F8FAFF] leading-tight"
              style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)' }}
            >
              Activities Log
            </h1>
            <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE] mt-0.5">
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

      {/* Analytics Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Output Chart */}
        <div className="zn-app-card p-6 sm:p-7 lg:col-span-2 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="zn-app-heading text-sm sm:text-base font-bold text-[#111735] dark:text-white flex items-center gap-2">
              <Calendar size={16} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
              Weekly Output
            </h2>
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-[#47516D] dark:text-[#B9C4DE]">
                {summary
                  ? `Total Hours: ${Math.round(((summary.totalDurationMinutes || 0) / 60) * 10) / 10}h`
                  : 'Total Hours: 0h'}
              </span>
              <Link
                href="/activities/history"
                className="text-xs font-bold text-[#6C3BFF] dark:text-[#00DDF1] hover:underline"
              >
                View History &rarr;
              </Link>
            </div>
          </div>

          <div className="h-52 w-full flex items-end justify-between gap-2 pt-6 px-1 sm:px-3">
            {summary?.weeklyHistory && summary.weeklyHistory.length > 0 ? (
              (() => {
                const maxMins = Math.max(
                  ...summary.weeklyHistory.map((d: { minutes?: number }) => d.minutes || 0),
                  60
                )
                return summary.weeklyHistory.map(
                  (
                    d: { minutes: number; isFuture?: boolean; day: string; dateStr: string },
                    i: number
                  ) => {
                    const hrsVal = Math.round((d.minutes / 60) * 10) / 10
                    return (
                      <div key={i} className="flex flex-col items-center gap-2 flex-1 group">
                        <span className="text-[11px] font-bold text-[#6C3BFF] dark:text-[#00DDF1] opacity-0 group-hover:opacity-100 transition-opacity">
                          {hrsVal}h
                        </span>
                        <div className="w-full max-w-[44px] bg-[#EDF1FF] dark:bg-white/8 rounded-t-2xl relative overflow-hidden h-32">
                          {!d.isFuture ? (
                            <motion.div
                              initial={prefersReduced ? false : { height: 0 }}
                              animate={{ height: `${(d.minutes / maxMins) * 100}%` }}
                              transition={{ duration: 0.6, delay: i * 0.05 }}
                              className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#6C3BFF] via-[#5265F5] to-[#00DDF1] rounded-t-2xl"
                            />
                          ) : (
                            <div
                              className="absolute inset-0 border border-dashed border-[#6C3BFF]/25 dark:border-white/15 rounded-t-2xl flex items-center justify-center"
                              title="Future day"
                            >
                              <span className="text-[8px] text-[#47516D]/50 dark:text-[#B9C4DE]/40 -rotate-90 whitespace-nowrap font-bold uppercase">
                                Future
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="text-center leading-tight">
                          <span className="text-xs font-bold text-[#111735] dark:text-white block">
                            {d.day}
                          </span>
                          <span className="text-[10px] text-[#47516D] dark:text-[#B9C4DE]">
                            {d.dateStr}
                          </span>
                        </div>
                      </div>
                    )
                  }
                )
              })()
            ) : (
              <div className="w-full text-center text-xs text-[#47516D] dark:text-[#B9C4DE] italic py-12">
                Loading weekly metrics...
              </div>
            )}
          </div>
        </div>

        {/* Category Ratio */}
        <div className="zn-app-card p-6 sm:p-7 space-y-5">
          <h2 className="zn-app-heading text-sm sm:text-base font-bold text-[#111735] dark:text-white flex items-center gap-2">
            <Layers size={16} className="text-[#6C3BFF] dark:text-[#00DDF1]" />
            Category Ratio
          </h2>
          <div className="space-y-4 max-h-[210px] overflow-y-auto pr-1">
            {summary?.timeAllocation && Object.keys(summary.timeAllocation).length > 0 ? (
              Object.entries(summary.timeAllocation).map(([cat, val]) => {
                const percentStr = `${Math.round(Number(val))}%`
                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#47516D] dark:text-[#B9C4DE]">{cat}</span>
                      <span className="text-[#111735] dark:text-white font-bold">
                        {percentStr}
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#EDF1FF] dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          categoryRatiosColors[cat] || 'bg-[#6C3BFF]'
                        }`}
                        style={{ width: percentStr }}
                      />
                    </div>
                  </div>
                )
              })
            ) : (
              <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] italic py-10 text-center">
                No categories recorded yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="zn-app-card p-4 sm:p-5 flex flex-wrap items-center gap-3 sm:gap-4">
        <div className="flex-1 min-w-[220px] relative">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#47516D] dark:text-[#B9C4DE]"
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
            <label htmlFor="act-cat-filter" className="text-[11px] uppercase font-bold text-[#47516D] dark:text-[#B9C4DE]">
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
            <label htmlFor="act-period-filter" className="text-[11px] uppercase font-bold text-[#47516D] dark:text-[#B9C4DE]">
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
            <label htmlFor="act-sort" className="text-[11px] uppercase font-bold text-[#47516D] dark:text-[#B9C4DE]">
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

      {/* Activities Timeline List */}
      <div className="space-y-4">
        <NoiseAlert data={summary?.noiseAlerts} />
        {activitiesQuery.isLoading ? (
          <div className="zn-app-card p-12 flex flex-col items-center justify-center min-h-[200px]">
            <div className="w-8 h-8 border-4 border-[#6C3BFF]/20 border-t-[#6C3BFF] rounded-full animate-spin" />
            <p className="text-xs text-[#47516D] dark:text-[#B9C4DE] font-bold mt-4 uppercase tracking-wider">
              Syncing activities list...
            </p>
          </div>
        ) : activities.length === 0 ? (
          <div className="zn-app-card p-12 text-center text-sm text-[#47516D] dark:text-[#B9C4DE] font-medium">
            No logged activities found in this filter category.
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {activities.map((a, idx) => (
              <motion.div
                layout={!prefersReduced}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
                key={a.id}
                className="zn-app-card zn-app-card-interactive p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                <div className="flex items-start gap-4">
                  <span className="w-10 h-10 rounded-xl bg-[#EDF1FF] dark:bg-[#090D20]/80 border border-[#6C3BFF]/15 dark:border-white/10 flex items-center justify-center font-bold text-xs text-[#6C3BFF] dark:text-[#00DDF1] shrink-0 mt-0.5">
                    {(page - 1) * 10 + idx + 1}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="zn-app-heading text-base font-bold text-[#111735] dark:text-white group-hover:text-[#6C3BFF] dark:group-hover:text-[#00DDF1] transition-colors">
                        {a.title}
                      </h3>
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                          categoryColors[a.category] || 'bg-[#6C3BFF]/10 text-[#6C3BFF]'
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
                              className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-[#6C3BFF]/25 bg-[#6C3BFF]/10 text-[#6C3BFF] dark:text-[#00DDF1] hover:bg-[#6C3BFF]/20 transition-colors"
                            >
                              <Target size={10} /> {linkedGoal ? linkedGoal.title : 'Goal'}
                            </Link>
                          )
                        })()}
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#47516D] dark:text-[#B9C4DE] mt-2">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Calendar size={13} /> {formatTime(a.startedAt)}
                      </span>
                      <span className="flex items-center gap-1.5 font-medium">
                        <Clock size={13} /> {a.durationMinutes} min
                      </span>
                      <span className="flex items-center gap-1.5 font-bold text-[#0099AD] dark:text-[#00DDF1]">
                        <Star size={13} className="fill-current" /> {a.valueScore * 2}/10 Value
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(a)}
                    className="p-2.5 rounded-xl border border-transparent hover:border-[#6C3BFF]/25 hover:bg-[#6C3BFF]/8 dark:hover:bg-white/5 text-[#47516D] dark:text-[#B9C4DE] hover:text-[#6C3BFF] dark:hover:text-[#00DDF1] transition-colors"
                    title="Edit Activity"
                    aria-label="Edit Activity"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenDelete(a.id)}
                    className="p-2.5 rounded-xl border border-transparent hover:border-red-500/25 hover:bg-red-500/10 text-[#47516D] dark:text-[#B9C4DE] hover:text-red-500 transition-colors"
                    title="Delete Activity"
                    aria-label="Delete Activity"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Pagination */}
      {activitiesQuery.data?.meta && activitiesQuery.data.meta.totalPages > 1 && (
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            className="px-4 py-2 rounded-xl border border-[#6C3BFF]/20 dark:border-white/15 bg-white/80 dark:bg-[#151B38] text-xs font-semibold text-[#111735] dark:text-white disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-xs font-bold text-[#47516D] dark:text-[#B9C4DE]">
            Page {page} of {activitiesQuery.data.meta.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= activitiesQuery.data.meta.totalPages}
            onClick={() => setPage((prev) => prev + 1)}
            className="px-4 py-2 rounded-xl border border-[#6C3BFF]/20 dark:border-white/15 bg-white/80 dark:bg-[#151B38] text-xs font-semibold text-[#111735] dark:text-white disabled:opacity-40"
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
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
              Title
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
              placeholder="Activity name"
            />
            {/* Auto-categorize suggestion badge */}
            <AnimatePresence>
              {autoSuggestion && autoSuggestion.suggestedCategory ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div
                    className={`mt-1.5 flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                      autoSuggestion.confidence >= 0.7
                        ? 'border-[#00DDF1]/30 bg-[#00DDF1]/8 dark:bg-[#00DDF1]/12 text-[#0099AD] dark:text-[#00DDF1]'
                        : 'border-[#6C3BFF]/25 bg-[#6C3BFF]/8 dark:bg-[#6C3BFF]/12 text-[#6C3BFF] dark:text-[#8A65F7]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      {autoSuggestion.confidence >= 0.7 ? (
                        <Sparkles size={13} />
                      ) : (
                        <Sparkles size={13} />
                      )}
                      Auto-suggested:{' '}
                      <span className="uppercase">{autoSuggestion.suggestedCategory}</span>
                      {autoSuggestion.fallbackUsed && (
                        <span className="text-[10px] opacity-70">(AI)</span>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCategory(autoSuggestion.suggestedCategory as typeof category)}
                      className="flex items-center gap-1 rounded-md bg-white/60 dark:bg-white/10 px-2 py-1 text-[10px] font-bold hover:bg-white/90 dark:hover:bg-white/20 transition-colors"
                      title="Apply suggestion"
                    >
                      <Check size={11} /> Apply
                    </button>
                  </div>
                </motion.div>
              ) : autoSuggestion && !autoSuggestion.suggestedCategory ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-1.5 flex items-center gap-1.5 rounded-lg border border-[#47516D]/25 bg-[#47516D]/5 px-3 py-2 text-[10px] font-semibold text-[#47516D] dark:text-[#B9C4DE]">
                    <Loader2 size={12} className="animate-spin" />
                    Analyzing title...
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as typeof category)}
              className="w-full px-3.5 py-2.5 zn-app-input text-sm"
            >
              <option value="Build">Build</option>
              <option value="Sell">Sell</option>
              <option value="Lead">Lead</option>
              <option value="Learn">Learn</option>
              <option value="Maintain">Maintain</option>
              <option value="Waste">Waste</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#47516D] dark:text-[#B9C4DE]">
                Value Score (1-10)
              </label>
              <input
                required
                type="number"
                value={valueScore}
                onChange={(e) => setValueScore(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 zn-app-input text-sm"
                min="1"
                max="10"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-[#6C3BFF]/10 dark:border-white/10 mt-6">
            <button
              type="button"
              onClick={() => {
                setAddOpen(false)
                setEditOpen(false)
              }}
              className="px-4 py-2.5 rounded-xl border border-[#6C3BFF]/20 dark:border-white/15 text-[#111735] dark:text-white text-xs font-semibold"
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
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete Activity">
        <div className="space-y-5">
          <p className="text-sm text-[#47516D] dark:text-[#B9C4DE] leading-relaxed">
            Are you sure you want to delete this activity? This action cannot be undone.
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
