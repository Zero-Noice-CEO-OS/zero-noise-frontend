import { useState } from 'react'
import { Alert, View } from 'react-native'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import type { Activity, DeepWorkSession } from '@zero-noise/api'
import { api } from './session'
import { Action, Badge, Card, Choices, Copy, Feedback, Field, ModalSheet, Screen, TrendChart, useAction } from './ui'
import { ActivityForm } from './workspace-screens'

const date = /^\d{4}-\d{2}-\d{2}$/
const emptyFilters = { from: '', to: '', week: 'All', goalId: '', category: 'All', minDuration: '' }
const fmtMins = (mins: number) => `${Math.floor(mins / 60)}h ${mins % 60}m`

export function TrendBars({ points, maximum }: { points: { label: string; value: number | null }[]; maximum?: number }) {
  return <TrendChart points={points} maximum={maximum} />
}

export function ActivityHistory() { return <History kind="activity" /> }
export function DeepWorkHistory() { return <History kind="focus" /> }

function History({ kind }: { kind: 'activity' | 'focus' }) {
  const router = useRouter()
  const cache = useQueryClient()
  const action = useAction()
  const [entry, setEntry] = useState(emptyFilters)
  const [applied, setApplied] = useState(emptyFilters)
  const [selectedDay, setSelectedDay] = useState('')
  const [adding, setAdding] = useState(false)
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null)
  const goals = useQuery({ queryKey: ['goals', 'history'], queryFn: () => api.goalService.getGoals({ status: 'Active', limit: 50 }) })
  const filters = { from: applied.from || undefined, to: applied.to || undefined, week: applied.week === 'All' ? undefined : applied.week,
    goalId: applied.goalId || undefined }
  const activity = useQuery({ queryKey: ['activities', 'weekly', applied], enabled: kind === 'activity',
    queryFn: () => api.activityService.getWeeklyHistory({ ...filters, category: applied.category !== 'All' ? applied.category : undefined }) })
  const focus = useQuery({ queryKey: ['deep-work', 'weekly', applied], enabled: kind === 'focus',
    queryFn: () => api.deepWorkService.getWeeklyHistory({ ...filters, minDuration: applied.minDuration || undefined }) })
  const active = kind === 'activity' ? activity : focus
  const days = active.data?.selectedWeek?.days ?? []
  const validDates = (!entry.from || date.test(entry.from)) && (!entry.to || date.test(entry.to)) && (!entry.from || !entry.to || entry.from <= entry.to)
  const activities = (activity.data?.selectedWeek?.activities ?? []).filter(item => !selectedDay || item.startedAt.slice(0, 10) === selectedDay)
  const sessions = (focus.data?.selectedWeek?.sessions ?? []).filter(item => !selectedDay || item.startedAt.slice(0, 10) === selectedDay)
  const weekOptions = ['All', ...(active.data?.weeks ?? []).map(week => week.label || `Week ${week.weekNumber}`)]
  const selectedWeekLabel = entry.week === 'All' ? 'All' : (active.data?.weeks?.find(w => `Week ${w.weekNumber}` === entry.week)?.label || entry.week)

  const groupedActivities = activities.reduce<Record<string, Activity[]>>((acc, item) => {
    const key = item.startedAt.slice(0, 10)
    ;(acc[key] ??= []).push(item)
    return acc
  }, {})
  const groupedSessions = sessions.reduce<Record<string, DeepWorkSession[]>>((acc, item) => {
    const key = item.startedAt.slice(0, 10)
    ;(acc[key] ??= []).push(item)
    return acc
  }, {})

  return <Screen title={kind === 'activity' ? 'Activity history' : 'Deep Work history'}>
    {kind === 'activity' && <Action label="+ Add Activity" onPress={() => setAdding(true)} />}
    <Card title="Filters">
      <Field label="From (YYYY-MM-DD)" value={entry.from} onChangeText={from => setEntry({ ...entry, from })} />
      <Field label="To (YYYY-MM-DD)" value={entry.to} onChangeText={to => setEntry({ ...entry, to })} />
      <Choices options={weekOptions} value={selectedWeekLabel} onChange={label => {
        if (label === 'All') { setEntry({ ...entry, week: 'All' }); return }
        const matched = active.data?.weeks?.find(w => (w.label || `Week ${w.weekNumber}`) === label)
        setEntry({ ...entry, week: matched ? `Week ${matched.weekNumber}` : label })
      }} />
      {kind === 'activity' ? <Choices options={['All', 'Build', 'Sell', 'Lead', 'Learn', 'Maintain', 'Waste']} value={entry.category} onChange={category => setEntry({ ...entry, category })} /> :
        <Field label="Minimum minutes" value={entry.minDuration} onChangeText={minDuration => setEntry({ ...entry, minDuration })} keyboardType="number-pad" />}
      <Action label="All goals" secondary={Boolean(entry.goalId)} onPress={() => setEntry({ ...entry, goalId: '' })} />
      {goals.data?.data.map(goal => <Action key={goal.id} label={goal.title} secondary={entry.goalId !== goal.id} onPress={() => setEntry({ ...entry, goalId: goal.id })} />)}
      <Action label="Apply filters" disabled={!validDates || Boolean(entry.minDuration && !/^\d+$/.test(entry.minDuration))} onPress={() => { setApplied(entry); setSelectedDay('') }} />
    </Card>
    <Feedback error={active.error || action.error} loading={active.isPending || action.busy} />
    <Card title={active.data?.selectedWeek?.label ?? 'Weekly overview'}>
      <TrendChart unit="m" points={days.map(day => ({ label: day.dayName, value: day.isFuture ? null : 'minutes' in day ? day.minutes : day.totalMinutes }))} />
      {!!days.length && <>
        <Action label="Entire week" secondary={Boolean(selectedDay)} onPress={() => setSelectedDay('')} />
        {days.map(day => {
          const mins = 'minutes' in day ? day.minutes : day.totalMinutes
          return <Action key={day.date} label={`${day.dayName} (${day.dateStr ?? day.date}) · ${day.isFuture ? 'Coming soon' : fmtMins(mins)}`} disabled={day.isFuture} secondary={selectedDay !== day.date} onPress={() => setSelectedDay(day.date)} />
        })}
      </>}
    </Card>
    {kind === 'activity' && Object.entries(groupedActivities).map(([dayKey, items]) => {
      const totalDayMins = items.reduce((s, a) => s + a.durationMinutes, 0)
      return <Card key={dayKey} title={`${dayKey} · Total ${fmtMins(totalDayMins)}`}>
        {items.map(item => <Card key={item.id} title={item.title}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            <Badge label={item.category} tone={item.category === 'Waste' ? 'danger' : 'accent'} />
            <Badge label={`${item.durationMinutes} min`} tone="neutral" />
            <Badge label={`Value ${item.valueScore}/5`} tone={item.valueScore >= 4 ? 'success' : 'neutral'} />
            {item.goal?.title && <Badge label={`Goal: ${item.goal.title}`} tone="accent" />}
          </View>
          <Copy muted>{new Date(item.startedAt).toLocaleTimeString()} – {item.endedAt ? new Date(item.endedAt).toLocaleTimeString() : '—'}</Copy>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Action label="Details" secondary onPress={() => router.push(`/activities/${item.id}`)} />
            <Action label="Edit" secondary onPress={() => setEditingActivity(item)} />
            <Action label="Delete" secondary onPress={() => Alert.alert('Delete this activity?', undefined, [{ text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: () => void action.run(async () => {
              await api.activityService.deleteActivity(item.id); await cache.invalidateQueries({ queryKey: ['activities'] }); await cache.invalidateQueries({ queryKey: ['dashboard'] })
            }) }])} />
          </View>
        </Card>)}
      </Card>
    })}
    {kind === 'focus' && Object.entries(groupedSessions).map(([dayKey, items]) => {
      const totalDayMins = items.reduce((s, x) => s + (x.actualDurationMinutes ?? x.plannedDurationMinutes), 0)
      return <Card key={dayKey} title={`${dayKey} · Total ${fmtMins(totalDayMins)}`}>
        {items.map(item => <SessionRecord key={item.id} item={item} />)}
      </Card>
    })}
    <ModalSheet visible={adding} title="Add Activity" onClose={() => setAdding(false)}>
      <ActivityForm onSaved={() => setAdding(false)} />
    </ModalSheet>
    <ModalSheet visible={Boolean(editingActivity)} title="Edit Activity" onClose={() => setEditingActivity(null)}>
      {editingActivity && <ActivityForm activity={editingActivity} onSaved={() => setEditingActivity(null)} />}
    </ModalSheet>
  </Screen>
}

function SessionRecord({ item }: { item: DeepWorkSession }) {
  const cache = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [output, setOutput] = useState(item.output ?? '')
  const [interruptions, setInterruptions] = useState(String(item.interruptions))
  const action = useAction()
  const mins = item.actualDurationMinutes ?? item.plannedDurationMinutes
  const ceoContribution = typeof item.deepWorkScore === 'number' ? (item.deepWorkScore / 1.5).toFixed(1) : null
  return <Card title={item.output || 'Deep Work'}>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      <Badge label={item.status} tone={item.status === 'COMPLETED' ? 'success' : 'neutral'} />
      <Badge label={`Focus ${mins} min`} tone="accent" />
      {item.goal?.title && <Badge label={`Goal: ${item.goal.title}`} tone="neutral" />}
      {ceoContribution !== null && <Badge label={`CEO Contribution ${ceoContribution}/10`} tone="success" />}
    </View>
    <Copy muted>{new Date(item.startedAt).toLocaleTimeString()} – {item.endedAt ? new Date(item.endedAt).toLocaleTimeString() : '—'} · {item.interruptions} interruptions</Copy>
    <Action label={editing ? 'Close edit' : 'Edit session'} secondary onPress={() => setEditing(!editing)} />
    {editing && <><Field label="Session output" value={output} onChangeText={setOutput} />
      <Field label="Interruptions" value={interruptions} onChangeText={setInterruptions} keyboardType="number-pad" />
      <Feedback error={action.error} loading={action.busy} />
      <Action label="Save session" disabled={action.busy || !/^\d+$/.test(interruptions)} onPress={() => void action.run(async () => {
        await api.deepWorkService.updateSession(item.id, { output: output.trim(), interruptions: Number(interruptions) })
        await cache.invalidateQueries({ queryKey: ['deep-work'] }); await cache.invalidateQueries({ queryKey: ['dashboard'] }); setEditing(false)
      })} />
    </>}
  </Card>
}
