import { useEffect, useState } from 'react'
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Edit3,
  Flame,
  Hammer,
  Plus,
  Search as SearchIcon,
  Sparkles,
  Sun,
  Target,
  Trash2,
  TrendingUp,
  Users,
  Wrench,
  Zap,
} from 'lucide-react-native'
import { CORE_SKILLS, VALUE_SCORE, goalLevelLabels, goalLevels, mainSkillOptions, type ActivityCategory, type Activity, type Goal } from '@zero-noise/api'
import { activityPeriods, activityRange, activitySort, activitySorts } from '@zero-noise/core'
import { WorkspaceHeader } from './chrome'
import { api, useSession } from './session'
import { fontFamilies, radii } from './theme-tokens'
import {
  Action,
  AreaLineChart,
  Badge,
  BreakdownRow,
  Card,
  Choices,
  CircularGauge,
  Copy,
  DonutChart,
  Feedback,
  Field,
  GlassSurface,
  ModalSheet,
  NoiseBanner,
  ProgressBar,
  RadarChart,
  Screen,
  StatGrid,
  StatTile,
  TrendChart,
  useAction,
  usePalette,
} from './ui'
import { VoiceInput } from './voice'

const activityCategories = ['Build', 'Sell', 'Lead', 'Learn', 'Maintain', 'Waste'] as const
const dateString = (zone = 'UTC') => new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
const confirm = (title: string, work: () => void) => Alert.alert(title, undefined, [{ text: 'Cancel' }, { text: 'Confirm', style: 'destructive', onPress: work }])
const formatDuration = (mins: number) => `${Math.floor(mins / 60)}h ${mins % 60}m`
const greetingForHour = () => {
  const hour = new Date().getHours()
  if (hour < 5) return 'Good Night'
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

export function Home() {
  const { user } = useSession()
  const { colors, mode } = usePalette()
  const router = useRouter()
  const cache = useQueryClient()
  const summary = useQuery({ queryKey: ['dashboard', 'summary'], queryFn: api.dashboardService.getSummary })
  const today = useQuery({ queryKey: ['dashboard', 'today'], queryFn: api.dashboardService.getTodayOverview })
  const analytics = useQuery({ queryKey: ['dashboard', 'analytics'], queryFn: api.dashboardService.getAnalytics })
  const activitySummary = useQuery({ queryKey: ['activities', 'summary'], queryFn: () => api.activityService.getSummary() })
  const insight = useQuery({ queryKey: ['dashboard', 'ai-insight'], queryFn: api.aiService.getDashboardInsight, staleTime: 120000, refetchOnWindowFocus: false })
  const skills = useQuery({ queryKey: ['skills', 'list'], queryFn: () => api.skillService.getSkills({ limit: 50 }) })
  const wearables = useQuery({ queryKey: ['workspace', 'wearable'], queryFn: api.v2Service.wearables })
  const [checkIn, setCheckIn] = useState(false)
  const [addActivity, setAddActivity] = useState(false)
  const [energy, setEnergy] = useState('7')
  const [priority1, setPriority1] = useState('')
  const [priority2, setPriority2] = useState('')
  const [priority3, setPriority3] = useState('')
  const [skill, setSkill] = useState<string>(CORE_SKILLS[0])
  const [risks, setRisks] = useState('')
  const form = useAction()

  const latestWearableEnergy = wearables.data?.readings?.[0]?.energy
  useEffect(() => {
    if (checkIn && latestWearableEnergy && energy === '7') {
      setEnergy(String(latestWearableEnergy))
    }
  }, [checkIn, latestWearableEnergy, energy])

  const skillChoices = mainSkillOptions(skills.data?.data ?? [])
  const allSkillOptions = [...skillChoices.own, ...skillChoices.core]
  const deepWorkMinutes = today.data?.deepWorkSummary.totalMinutes ?? 0
  const deepWorkPct = Math.min(100, Math.round((deepWorkMinutes / 180) * 100))
  const otherMinutes = today.data?.activitiesSummary.totalMinutes ?? 0
  const energyValue = summary.data?.energy ?? null
  const energyLabel = energyValue === null ? 'Not logged' : energyValue >= 7 ? 'Good' : energyValue >= 4 ? 'Moderate' : 'Low'
  const energyTone = energyValue === null ? 'neutral' : energyValue >= 7 ? 'success' : energyValue >= 4 ? 'warn' : 'danger'
  const topPriority = Array.isArray(summary.data?.topPriorities) ? summary.data?.topPriorities[0] : undefined
  const compound = summary.data?.compoundIndex
  const formattedDate = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())
  const radarAxes = (analytics.data?.skillDistribution ?? []).slice(0, 5).map(s => ({ label: s.name, value: s.currentScore }))

  return <Screen topSafe ambient="overview" header={<WorkspaceHeader />}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: colors.text, fontFamily: fontFamilies.extrabold, fontSize: 25, letterSpacing: -0.5 }}>
          {greetingForHour()}, {user?.name ?? 'Founder'}
        </Text>
        <Text style={{ color: colors.secondaryText, fontFamily: fontFamilies.medium, fontSize: 13.5 }}>
          Focus on what matters. Execute with clarity.
        </Text>
      </View>
      <GlassSurface variant="inset" style={{ paddingHorizontal: 10, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Calendar size={14} color={colors.accent} />
        <Text style={{ color: colors.secondaryText, fontFamily: fontFamilies.mono, fontSize: 11.5 }}>{formattedDate}</Text>
      </GlassSurface>
    </View>

    <Feedback error={summary.error || today.error} loading={summary.isPending || today.isPending} />
    <NoiseBanner
      detected={activitySummary.data?.noiseAlerts?.noiseDetected}
      recommendation={activitySummary.data?.noiseAlerts?.recommendation}
      wastePercentage={activitySummary.data?.noiseAlerts?.noisePercentage}
    />

    {summary.data && <>
      <GlassSurface variant="featured" style={{ padding: 18, flexDirection: 'row', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
        <CircularGauge
          value={summary.data.currentCeoScore ?? 0}
          max={100}
          size={128}
          label="CEO Score"
          centerText={String(summary.data.currentCeoScore ?? 0)}
          subText="Active"
        />
        <View style={{ flex: 1, minWidth: 160, gap: 8 }}>
          <Badge label="Executive Index" tone="accent" />
          <Copy>Daily execution, focus discipline, energy, and capability compounding.</Copy>
          <Action label="Full Analytics" secondary compact onPress={() => router.push('/progress')} />
        </View>
      </GlassSurface>

      <StatGrid>
        <StatTile
          label="Deep Work Today"
          value={formatDuration(deepWorkMinutes)}
          progress={deepWorkPct}
          icon={<Clock size={14} color={colors.accent} />}
          badge={{ label: `${deepWorkPct}%`, tone: deepWorkPct >= 80 ? 'success' : 'accent' }}
          detail={deepWorkMinutes >= 180 ? '3h goal reached' : `${180 - deepWorkMinutes}m left of 3h`}
        />
        <StatTile
          label="Energy Level"
          value={energyValue !== null ? `${energyValue}/10` : '—'}
          progress={energyValue !== null ? energyValue * 10 : 0}
          icon={<Zap size={14} color={colors.accent} />}
          badge={{ label: energyLabel, tone: energyTone }}
          detail={energyValue === null ? 'Log check-in' : 'Morning readiness'}
        />
        <StatTile
          label="Top Priority"
          value={topPriority ? String(topPriority) : 'Not set'}
          icon={<Target size={14} color={colors.accent} />}
          detail={today.data?.morningCheckIn ? 'Active today' : 'Set in check-in'}
        />
        <StatTile
          label="Capability"
          value={`${summary.data.currentCapability ?? 0}/10`}
          progress={(summary.data.currentCapability ?? 0) * 10}
          icon={<Flame size={14} color={colors.warning} />}
          badge={{ label: `${summary.data.currentStreak ?? 0}d`, tone: (summary.data.currentStreak ?? 0) > 0 ? 'success' : 'neutral' }}
          detail={`${summary.data.currentGoalsCount ?? 0} active goals`}
        />
      </StatGrid>
    </>}

    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: colors.text, fontFamily: fontFamilies.bold, fontSize: 16 }}>Quick Actions</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/search')}>
          <Text style={{ color: colors.accent, fontFamily: fontFamilies.semibold, fontSize: 13 }}>Search all →</Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Action label="Add Activity" compact icon={<Plus size={15} color={mode === 'dark' ? '#04121F' : '#FFFFFF'} />} onPress={() => setAddActivity(true)} />
        <Action label="Morning Check-in" secondary compact icon={<Sun size={15} color={colors.accent} />} onPress={() => setCheckIn(!checkIn)} />
        <Action label="Start Deep Work" secondary compact icon={<Clock size={15} color={colors.accent} />} onPress={() => router.push('/deep-work')} />
        <Action label="Ask AI Coach" secondary compact icon={<Sparkles size={15} color={colors.accent} />} onPress={() => router.push('/coach')} />
      </ScrollView>
    </View>

    <Card title="Today’s Plan" right={today.data?.morningCheckIn ? <Badge label={`Energy ${today.data.morningCheckIn.energy}/10`} tone="accent" /> : undefined}>
      {today.data?.morningCheckIn ? <>
        {today.data.morningCheckIn.mainSkill && <Badge label={`Skill: ${today.data.morningCheckIn.mainSkill}`} tone="neutral" />}
        {(today.data.morningCheckIn.topPriorities as string[]).map((priority, index) => (
          <Copy key={index}>#{index + 1} · {priority}</Copy>
        ))}
        {!!today.data.morningCheckIn.risks && <Copy muted>Risks: {today.data.morningCheckIn.risks}</Copy>}
        <Action label="Start Deep Work" secondary compact onPress={() => router.push('/deep-work')} />
      </> : <>
        <Copy muted>Set your energy, top 3 priorities, and primary capability for today.</Copy>
        <Action label={checkIn ? 'Close check-in' : 'Complete Morning Check-in'} compact onPress={() => setCheckIn(!checkIn)} />
      </>}
      {checkIn && <>
        <Copy muted>Mood / Energy presets</Copy>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
          <Action label="Optimal (9)" compact secondary={energy !== '9'} onPress={() => setEnergy('9')} />
          <Action label="Steady (7)" compact secondary={energy !== '7'} onPress={() => setEnergy('7')} />
          <Action label="Drained (4)" compact secondary={energy !== '4'} onPress={() => setEnergy('4')} />
        </View>
        <Field label="Energy (1–10)" value={energy} keyboardType="number-pad" onChangeText={setEnergy} />
        <Field label="Priority #1" value={priority1} onChangeText={setPriority1} />
        <Field label="Priority #2 (optional)" value={priority2} onChangeText={setPriority2} />
        <Field label="Priority #3 (optional)" value={priority3} onChangeText={setPriority3} />
        <Copy muted>Main Skill Focus</Copy>
        <Choices options={allSkillOptions} value={skill} onChange={setSkill} />
        <Field label="Risks / Bottlenecks (optional)" value={risks} onChangeText={setRisks} />
        <Feedback error={form.error} loading={form.busy} />
        <Action label="Submit check-in" disabled={form.busy || !priority1.trim() || Number(energy) < 1 || Number(energy) > 10} onPress={() => void form.run(async () => {
          const topPriorities = [priority1, priority2, priority3].map(v => v.trim()).filter(Boolean)
          await api.dailyLogsService.submitMorningCheckIn({ date: dateString(user?.timezone), energy: Number(energy), topPriorities, mainSkill: skill, risks: risks.trim() || undefined })
          await cache.invalidateQueries({ queryKey: ['dashboard'] }); setCheckIn(false)
        })} />
      </>}
    </Card>

    {today.data && <Card title="Time Allocation">
      <DonutChart
        centerLabel={formatDuration(deepWorkMinutes + otherMinutes)}
        segments={[
          { label: 'Deep Work', value: deepWorkMinutes, color: colors.accent },
          { label: 'Other Activities', value: otherMinutes, color: colors.blueAccent },
        ]}
      />
    </Card>}

    {analytics.data && <>
      <Card title="CEO Score Trend (7D)">
        <AreaLineChart maximum={100} points={analytics.data.ceoScoreTrend.slice(-7).map(item => ({ label: String(item.date ?? '').slice(5), value: item.score }))} />
      </Card>
      <Card title="Capability Radar" right={<Action label="Audit Skills" secondary compact onPress={() => router.push('/skills')} />}>
        {radarAxes.length >= 3 && <RadarChart axes={radarAxes} max={10} />}
        {analytics.data.skillDistribution.slice(0, 5).map(item => (
          <BreakdownRow key={item.name} label={item.name} value={item.currentScore} total={10} hint={`${item.currentScore}/10`} />
        ))}
        {!analytics.data.skillDistribution.length && <Copy muted>No tracked skills yet.</Copy>}
      </Card>
    </>}

    <Card title="AI Coach Insight" variant="featured" right={<Sparkles size={18} color={colors.accent} />}>
      <Feedback error={insight.error} loading={insight.isPending} />
      {insight.data && <>
        {insight.data.metadata?.fallbackUsed && <Badge label="Data-backed summary" tone="neutral" />}
        <Copy>{insight.data.summary}</Copy>
        {[...(insight.data.priorityActions ?? []), ...(insight.data.recommendations ?? [])].slice(0, 3).map((item, idx) => (
          <Copy key={idx} muted>• {item}</Copy>
        ))}
        <Action label="Open Coach" icon={<ArrowRight size={16} color={mode === 'dark' ? '#04121F' : '#FFFFFF'} />} compact onPress={() => router.push('/coach')} />
      </>}
    </Card>

    {compound && <Card title="Compound Index (7-Day)">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
        <Badge label={compound.compoundingStatus} tone={compound.compoundingStatus === 'Compounding' ? 'success' : compound.compoundingStatus === 'Regressing' ? 'danger' : 'neutral'} />
        {typeof compound.percentageDelta === 'number' && <Copy mono>{compound.percentageDelta >= 0 ? '+' : ''}{compound.percentageDelta.toFixed(1)}%</Copy>}
      </View>
      <Copy muted>Current 7d avg: {Number(compound.current7DayAvg ?? 0).toFixed(1)} · Previous: {compound.previous7DayAvg !== null && compound.previous7DayAvg !== undefined ? Number(compound.previous7DayAvg).toFixed(1) : 'Baseline'}</Copy>
      <TrendChart maximum={10} points={(compound.dailyBreakdown ?? []).map(d => ({ label: String(d.date ?? '').slice(5), value: d.score }))} />
    </Card>}

    {activitySummary.data?.weeklyHistory && <Card title="Activity Overview" right={<Action label="History" secondary compact onPress={() => router.push('/activity-history')} />}>
      <TrendChart unit="m" points={activitySummary.data.weeklyHistory.map(d => ({ label: d.day, value: d.minutes }))} />
    </Card>}

    {analytics.data && <Card title="Active Goals" right={<Action label="View All" secondary compact onPress={() => router.push('/goals')} />}>
      {analytics.data.goalTrend.slice(0, 3).map((item, idx) => (
        <BreakdownRow key={idx} label={item.title} value={item.progress} total={100} hint={`${item.progress}%`} />
      ))}
      {!analytics.data.goalTrend.length && <Copy muted>No active goals yet.</Copy>}
    </Card>}

    {summary.data && <Card title="Recent Reviews" right={<Action label="View All" secondary compact onPress={() => router.push('/reviews')} />}>
      <Copy>{summary.data.latestReview ? `Latest ${summary.data.latestReview.type} review · ${String(summary.data.latestReview.date).slice(0, 10)}` : 'No executive reviews generated yet.'}</Copy>
      <Copy muted>{summary.data.currentGoalsCount} active goals tracked</Copy>
    </Card>}

    <ModalSheet visible={addActivity} title="Add Activity" onClose={() => setAddActivity(false)}>
      <ActivityForm onSaved={() => setAddActivity(false)} />
    </ModalSheet>
  </Screen>
}

export function ActivityForm({ activity, onSaved }: { activity?: Activity; onSaved: () => void }) {
  const cache = useQueryClient()
  const [title, setTitle] = useState(activity?.title ?? '')
  const [description, setDescription] = useState(activity?.description ?? '')
  const [category, setCategory] = useState<ActivityCategory>(activity?.category ?? 'Build')
  const [automatic, setAutomatic] = useState(!activity)
  const [suggestionReason, setSuggestionReason] = useState('')
  const [duration, setDuration] = useState(String(activity?.durationMinutes ?? 25))
  const [value, setValue] = useState(String(activity?.valueScore ?? VALUE_SCORE.default))
  const [goalId, setGoalId] = useState(activity?.goalId ?? '')
  const goals = useQuery({ queryKey: ['goals', 'activity-picker'], queryFn: () => api.goalService.getGoals({ status: 'Active' }) })
  const form = useAction()

  useEffect(() => {
    if (!automatic || !title.trim() || title.trim().length < 3) return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      void api.activityService.autoCategorize({ title: title.trim(), description: description.trim() }, controller.signal)
        .then(res => { setCategory(res.category); setSuggestionReason(res.reason || '') })
        .catch(() => {})
    }, 550)
    return () => { clearTimeout(timer); controller.abort() }
  }, [automatic, title, description])

  return <Card title={activity ? 'Edit activity' : 'Add activity'}>
    <Field label="Activity title" value={title} onChangeText={setTitle} />
    <Field label="Description" multiline value={description} onChangeText={setDescription} />
    <VoiceInput context="activity" onTranscript={setDescription} />
    <Choices options={['Automatic', ...activityCategories]} value={automatic ? 'Automatic' : category} onChange={next => {
      if (next === 'Automatic') { setAutomatic(true); return }
      setAutomatic(false); setCategory(next as ActivityCategory)
    }} />
    {automatic && <Copy muted>Auto-selected: {category}{suggestionReason ? ` — ${suggestionReason}` : ''}</Copy>}
    {!automatic && !!suggestionReason && <Copy muted>AI suggestion reason: {suggestionReason}</Copy>}
    <Action label="Suggest activity category" secondary disabled={form.busy || !title.trim()} onPress={() => void form.run(async () => {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 10000)
      try {
        const res = await api.activityService.autoCategorize({ title: title.trim(), description: description.trim() }, controller.signal)
        setCategory(res.category); setSuggestionReason(res.reason || ''); setAutomatic(false)
      } finally { clearTimeout(timer) }
    })} />
    <Field label="Duration in minutes" value={duration} onChangeText={setDuration} keyboardType="number-pad" />
    <Field label="Value score (1–5)" value={value} onChangeText={setValue} keyboardType="number-pad" />
    <Action label="No linked goal" secondary={Boolean(goalId)} onPress={() => setGoalId('')} />
    {goals.data?.data.map(goal => <Action key={goal.id} label={goal.title} secondary={goal.id !== goalId} onPress={() => setGoalId(goal.id)} />)}
    <Feedback error={form.error} loading={form.busy} />
    <Action label="Save activity" disabled={form.busy || !title.trim() || Number(duration) < 1 || Number(value) < 1 || Number(value) > VALUE_SCORE.max} onPress={() => void form.run(async () => {
      const input = { title: title.trim(), description: description.trim(), category, durationMinutes: Number(duration), valueScore: Number(value), goalId: goalId || null }
      if (activity) await api.activityService.updateActivity(activity.id, input)
      else await api.activityService.createActivity(input)
      await cache.invalidateQueries({ queryKey: ['activities'] }); await cache.invalidateQueries({ queryKey: ['dashboard'] }); onSaved()
    })} />
  </Card>
}

export function Activities() {
  const router = useRouter()
  const cache = useQueryClient()
  const action = useAction()
  const [page, setPage] = useState(1)
  const [category, setCategory] = useState('All')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<Activity | null>(null)
  const [period, setPeriod] = useState('All')
  const [sort, setSort] = useState('Newest')
  const [search, setSearch] = useState('')
  const summary = useQuery({ queryKey: ['activities', 'summary'], queryFn: () => api.activityService.getSummary() })
  const list = useQuery({ queryKey: ['activities', category, page, period, sort, search.trim()], queryFn: () => api.activityService.getActivities({
    page, limit: 10, category: category === 'All' ? undefined : category, ...activityRange(period), ...activitySort(sort), searchQuery: search.trim() || undefined,
  }) })
  const distEntries = Object.entries(summary.data?.categoryTotals ?? summary.data?.categoryAllocation ?? {})
  const totalCatMin = distEntries.reduce((sum, [, mins]) => sum + Number(mins || 0), 0)
  const totalDurationMinutes = Number(summary.data?.totalDurationMinutes ?? 0)
  const totalHours = typeof summary.data?.totalHours === 'number' ? summary.data.totalHours : totalDurationMinutes / 60
  const avgValueScore = Number(summary.data?.valueScoreAverage ?? summary.data?.averageValueScore ?? 0)
  const categoryIcon = (cat: ActivityCategory) => {
    const map = { Build: Hammer, Sell: TrendingUp, Lead: Users, Learn: BookOpen, Maintain: Wrench, Waste: Trash2 }
    const Icon = map[cat] ?? Hammer
    return <Icon size={16} color={cat === 'Waste' ? colors.error : colors.accent} />
  }
  const { colors } = usePalette()
  return <Screen title="Activities Log" subtitle="Log and review your work." topSafe header={<WorkspaceHeader />}>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      <Action label={adding ? 'Close form' : '+ Add activity'} onPress={() => setAdding(!adding)} />
      <Action label="Weekly history" secondary onPress={() => router.push('/activity-history')} />
    </View>
    {adding && <ActivityForm onSaved={() => setAdding(false)} />}
    <NoiseBanner
      detected={summary.data?.noiseAlerts?.noiseDetected}
      recommendation={summary.data?.noiseAlerts?.recommendation}
      wastePercentage={summary.data?.noiseAlerts?.noisePercentage}
    />
    {summary.data && <StatGrid>
      <StatTile label="Total Hours" value={`${totalHours.toFixed(1)}h`} detail={`${totalDurationMinutes} min`} />
      <StatTile label="Avg Value Score" value={`${avgValueScore.toFixed(1)} / 5`} progress={(avgValueScore / 5) * 100} />
      <StatTile label="Noise Alerts" value={summary.data.noiseAlerts?.noiseDetected ? 'Detected' : 'Clear'} badge={{ label: `${Math.round(summary.data.noiseAlerts?.noisePercentage ?? 0)}% Noise`, tone: summary.data.noiseAlerts?.noiseDetected ? 'warn' : 'success' }} />
    </StatGrid>}
    {summary.data?.weeklyHistory && <Card title="Weekly Output">
      <TrendChart unit="m" points={summary.data.weeklyHistory.map(d => ({ label: d.day, value: d.minutes }))} />
    </Card>}
    {!!distEntries.length && <Card title="Category Ratio">
      {distEntries.map(([cat, mins]) => <BreakdownRow key={cat} label={cat} value={Number(mins)} total={Math.max(1, totalCatMin)} hint={`${mins} min (${totalCatMin > 0 ? Math.round((Number(mins) / totalCatMin) * 100) : 0}%)`} />)}
    </Card>}
    <Card title="Search and sort">
      <Field label="Search activities" value={search} onChangeText={next => { setSearch(next); setPage(1) }} leftIcon={<SearchIcon size={16} color={colors.mutedText} />} />
      <Choices options={activityPeriods} value={period} onChange={next => { setPeriod(next); setPage(1) }} />
      <Choices options={activitySorts} value={sort} onChange={next => { setSort(next); setPage(1) }} />
    </Card>
    <Choices options={['All', ...activityCategories]} value={category} onChange={next => { setCategory(next); setPage(1) }} />
    <Feedback error={list.error || action.error} loading={list.isPending || action.busy} />
    {list.data?.data.length === 0 && <Card><Copy>No activities match this filter.</Copy></Card>}
    {list.data?.data.map((item, idx) => <GlassSurface key={item.id} variant="kpi" style={{ padding: 14, gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: colors.insetSurface, alignItems: 'center', justifyContent: 'center' }}>
            {categoryIcon(item.category)}
          </View>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ color: colors.text, fontFamily: fontFamilies.bold, fontSize: 15 }}>
              #{(page - 1) * 10 + idx + 1} · {item.title}
            </Text>
            <Text style={{ color: colors.mutedText, fontFamily: fontFamilies.mono, fontSize: 12 }}>
              {item.category} · {item.durationMinutes}m · Value {item.valueScore}/5
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Edit activity" onPress={() => setEditing(item)} style={{ padding: 8 }}>
            <Edit3 size={16} color={colors.accent} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Delete activity" onPress={() => confirm('Delete this activity?', () => void action.run(async () => {
            await api.activityService.deleteActivity(item.id); await cache.invalidateQueries({ queryKey: ['activities'] }); await cache.invalidateQueries({ queryKey: ['dashboard'] })
          }))} style={{ padding: 8 }}>
            <Trash2 size={16} color={colors.error} />
          </Pressable>
        </View>
      </View>
      {item.goal?.title && <Badge label={`Goal: ${item.goal.title}`} tone="accent" />}
      {!!item.description && <Copy muted>{item.description}</Copy>}
      <Action label="Details" secondary compact onPress={() => router.push(`/activities/${item.id}`)} />
    </GlassSurface>)}
    {list.data && list.data.meta.totalPages > 1 && <Card>
      <Copy muted>Page {page} of {list.data.meta.totalPages} ({list.data.meta.total} total)</Copy>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {page > 1 && <Action label="Previous" secondary onPress={() => setPage(page - 1)} />}
        {page < list.data.meta.totalPages && <Action label="Next" secondary onPress={() => setPage(page + 1)} />}
      </View>
    </Card>}
    <ModalSheet visible={Boolean(editing)} title="Edit Activity" onClose={() => setEditing(null)}>
      {editing && <ActivityForm activity={editing} onSaved={() => setEditing(null)} />}
    </ModalSheet>
  </Screen>
}

export function ActivityDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const cache = useQueryClient()
  const form = useAction()
  const list = useQuery({ queryKey: ['activities', 'record', id], queryFn: () => api.activityService.getActivity(id) })
  return <Screen title={list.data?.title ?? 'Activity'}>
    <Feedback error={list.error || form.error} loading={list.isPending || form.busy} />
    {list.data && <><ActivityForm activity={list.data} onSaved={() => router.back()} />
      <Action label="Delete activity" secondary onPress={() => confirm('Delete this activity?', () => void form.run(async () => {
        await api.activityService.deleteActivity(id); await cache.invalidateQueries({ queryKey: ['activities'] }); await cache.invalidateQueries({ queryKey: ['dashboard'] }); router.back()
      }))} /></>}
  </Screen>
}

function GoalForm({ goal, onSaved }: { goal?: Goal; onSaved: () => void }) {
  const cache = useQueryClient()
  const [title, setTitle] = useState(goal?.title ?? '')
  const [metric, setMetric] = useState(goal?.metric ?? '')
  const [level, setLevel] = useState<string>(goal?.level ?? 'Monthly')
  const [baseline, setBaseline] = useState(String(goal?.baseline ?? 0))
  const [target, setTarget] = useState(String(goal?.target ?? ''))
  const [deadline, setDeadline] = useState(goal?.deadline?.slice(0, 10) ?? '')
  const [nextAction, setNextAction] = useState(goal?.nextAction ?? '')
  const form = useAction()
  const labelForLevel = (lv: string) => goalLevelLabels[lv as keyof typeof goalLevelLabels] ?? lv
  return <Card title={goal ? 'Edit goal' : 'New goal'}>
    <Field label="Goal title" value={title} onChangeText={setTitle} />
    <Choices options={goalLevels.map(labelForLevel)} value={labelForLevel(level)} onChange={selectedLabel => {
      const matched = goalLevels.find(lv => labelForLevel(lv) === selectedLabel)
      if (matched) setLevel(matched)
    }} />
    <Field label="Metric" value={metric} onChangeText={setMetric} />
    <Field label="Baseline" value={baseline} onChangeText={setBaseline} keyboardType="decimal-pad" />
    <Field label="Target" value={target} onChangeText={setTarget} keyboardType="decimal-pad" />
    <Field label="Due date (YYYY-MM-DD)" value={deadline} onChangeText={setDeadline} />
    <Field label="Next action" value={nextAction} onChangeText={setNextAction} />
    <Feedback error={form.error} loading={form.busy} />
    <Action label="Save goal" disabled={form.busy || !title.trim() || !metric.trim() || !target.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)} onPress={() => void form.run(async () => {
      const input = { title: title.trim(), level, metric: metric.trim(), baseline: Number(baseline), target: Number(target), deadline, nextAction: nextAction.trim() }
      if (goal) await api.goalService.updateGoal(goal.id, input)
      else await api.goalService.createGoal(input)
      await cache.invalidateQueries({ queryKey: ['goals'] }); await cache.invalidateQueries({ queryKey: ['dashboard'] }); onSaved()
    })} />
  </Card>
}

export function Goals() {
  const router = useRouter()
  const [adding, setAdding] = useState(false)
  const [level, setLevel] = useState('All')
  const [page, setPage] = useState(1)
  const list = useQuery({ queryKey: ['goals', level, page], queryFn: () => api.goalService.getGoals({ level: level === 'All' ? undefined : level, page, limit: 15 }) })
  const sub = useQuery({ queryKey: ['subscription'], queryFn: api.subscriptionService.getDetails })
  const goals = list.data?.data ?? []
  const labelForLevel = (lv: string) => lv === 'All' ? 'All' : (goalLevelLabels[lv as keyof typeof goalLevelLabels] ?? lv)
  const onTrackCount = goals.filter(g => g.status === 'Active' && (g.pace === 'On Track' || !g.daysBehind)).length
  const atRiskCount = goals.filter(g => g.status === 'Active' && g.daysBehind && g.daysBehind > 0).length
  const completedCount = goals.filter(g => g.status === 'Completed' || g.progress >= 100).length
  const planName = sub.data?.subscription?.plan ?? 'Free'
  const isFree = planName.toLowerCase().includes('free')

  function handleNewGoalPress() {
    if (!adding && isFree && (list.data?.meta.total ?? goals.length) >= 5) {
      Alert.alert('Free Tier Limit Reached', 'Free tier includes up to 5 active goals. Upgrade your plan for unlimited goals.', [
        { text: 'Cancel' },
        { text: 'View Plans', onPress: () => router.push('/subscription') },
      ])
      return
    }
    setAdding(!adding)
  }

  return <Screen title="Goals Tracker" subtitle="Track milestones, pace, and execution alignment." topSafe header={<WorkspaceHeader />}>
    <Action label={adding ? 'Close form' : '+ New goal'} onPress={handleNewGoalPress} />
    {adding && <GoalForm onSaved={() => setAdding(false)} />}
    <StatGrid>
      <StatTile label="Total Goals" value={String(list.data?.meta.total ?? goals.length)} />
      <StatTile label="On Track" value={String(onTrackCount)} badge={{ label: 'Healthy', tone: 'success' }} />
      <StatTile label="At Risk / Behind" value={String(atRiskCount)} badge={{ label: atRiskCount > 0 ? 'Attention' : 'None', tone: atRiskCount > 0 ? 'warn' : 'neutral' }} />
      <StatTile label="Completed" value={String(completedCount)} badge={{ label: 'Done', tone: 'accent' }} />
    </StatGrid>
    <Choices options={['All', ...goalLevels].map(labelForLevel)} value={labelForLevel(level)} onChange={selectedLabel => {
      const matched = ['All', ...goalLevels].find(lv => labelForLevel(lv) === selectedLabel)
      if (matched) { setLevel(matched); setPage(1) }
    }} />
    <Feedback error={list.error} loading={list.isPending} />
    {list.data?.data.length === 0 && <Card><Copy>No goals match this filter.</Copy></Card>}
    {list.data?.data.map(goal => {
      const statusTone = goal.status === 'Completed' ? 'success' : (goal.daysBehind && goal.daysBehind > 0) ? 'warn' : 'accent'
      const statusText = goal.status === 'Completed' ? 'Completed' : (goal.daysBehind && goal.daysBehind > 0) ? `Behind (${goal.daysBehind}d)` : (goal.pace || goal.status)
      return <Card key={goal.id} title={goal.title}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Badge label={labelForLevel(goal.level)} tone="neutral" />
          <Badge label={statusText} tone={statusTone} />
        </View>
        <Copy>{goal.currentValue} / {goal.target} {goal.metric} · {goal.progress}%</Copy>
        <ProgressBar value={goal.progress} tone={statusTone === 'warn' ? 'warn' : statusTone === 'success' ? 'success' : 'accent'} />
        {!!goal.nextAction && <Copy muted>Next: {goal.nextAction}</Copy>}
        <Copy muted>Due {goal.deadline.slice(0, 10)}</Copy>
        <Action label="View goal" secondary onPress={() => router.push(`/goals/${goal.id}`)} />
      </Card>
    })}
    {page > 1 && <Action label="Previous page" secondary onPress={() => setPage(page - 1)} />}
    {list.data && page < list.data.meta.totalPages && <Action label="Next page" secondary onPress={() => setPage(page + 1)} />}
  </Screen>
}

export function GoalDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const cache = useQueryClient()
  const router = useRouter()
  const [value, setValue] = useState('')
  const [editing, setEditing] = useState(false)
  const [tab, setTab] = useState('Overview')
  const form = useAction()
  const detail = useQuery({ queryKey: ['goals', 'detail', id], queryFn: () => api.goalService.getGoal(id) })
  const insight = useQuery({ queryKey: ['goals', 'insight', id], queryFn: () => api.aiService.getGoalInsight(id), enabled: Boolean(id), staleTime: 120000, refetchOnWindowFocus: false })
  const g = detail.data
  const daysRemaining = g ? Math.ceil((Date.parse(g.deadline) - Date.now()) / 86400000) : 0
  const riskLevel = !g ? 'Low' : (g.daysBehind && g.daysBehind > 5) || daysRemaining < 0 ? 'High' : (g.daysBehind && g.daysBehind > 0) ? 'Medium' : 'Low'
  const activitiesCount = g?.activities?.length ?? 0
  const dwCount = g?.deepWorkSessions?.length ?? 0
  const tabOptions = ['Overview', `Activities (${activitiesCount})`, `Deep Work (${dwCount})`, 'History', 'Updates', 'AI Insight']
  const activeTab = tabOptions.find(t => t.startsWith(tab.split(' (')[0])) ?? 'Overview'

  return <Screen title={g?.title ?? 'Goal'} subtitle={g ? `${goalLevelLabels[g.level] ?? g.level} · ${g.status}` : undefined}>
    <Feedback error={detail.error || form.error} loading={detail.isPending || form.busy} />
    {g && <>
      <StatGrid>
        <StatTile label="Progress" value={`${g.progress}%`} progress={g.progress} badge={{ label: g.pace || g.status, tone: riskLevel === 'High' ? 'danger' : riskLevel === 'Medium' ? 'warn' : 'success' }} />
        <StatTile label="Current / Target" value={`${g.currentValue} / ${g.target}`} detail={`${g.metric} (Baseline ${g.baseline})`} />
        <StatTile label="Target Date" value={g.deadline.slice(0, 10)} detail={daysRemaining >= 0 ? `${daysRemaining} days remaining` : `${Math.abs(daysRemaining)} days overdue`} />
        <StatTile label="Goal Health" value={`Risk: ${riskLevel}`} badge={{ label: riskLevel, tone: riskLevel === 'High' ? 'danger' : riskLevel === 'Medium' ? 'warn' : 'success' }} detail={g.daysBehind ? `${g.daysBehind} days behind pace` : 'On pace'} />
      </StatGrid>
      <Choices options={tabOptions} value={activeTab} onChange={next => setTab(next.split(' (')[0])} />
      {tab === 'Overview' && <>
        <Card title="Update progress">
          <ProgressBar value={g.progress} />
          {!!g.nextAction && <Copy>Next action · {g.nextAction}</Copy>}
          <Field label={`New progress value (${g.metric})`} value={value} onChangeText={setValue} keyboardType="decimal-pad" />
          <Action label="Save progress" disabled={!value.trim() || form.busy} onPress={() => void form.run(async () => {
            await api.goalService.updateProgress(id, Number(value)); setValue(''); await cache.invalidateQueries({ queryKey: ['goals'] }); await cache.invalidateQueries({ queryKey: ['dashboard'] })
          })} />
        </Card>
        {!!g.timeline?.length && <Card title="Progress Trend">
          <TrendChart maximum={100} unit="%" points={g.timeline.map(pt => ({ label: pt.date.slice(5, 10), value: pt.progress, meta: `${pt.value} ${g.metric}` }))} />
        </Card>}
        <Card title="Goal Details">
          <Copy>Level · {goalLevelLabels[g.level] ?? g.level}</Copy>
          <Copy>Metric · {g.metric}</Copy>
          <Copy>Baseline · {g.baseline}</Copy>
          <Copy>Target · {g.target}</Copy>
          <Copy>Target Date · {g.deadline.slice(0, 10)}</Copy>
          <Copy muted>Created · {g.createdAt.slice(0, 10)}</Copy>
        </Card>
        <Action label={editing ? 'Close edit' : 'Edit goal'} secondary onPress={() => setEditing(!editing)} />
        {editing && <GoalForm goal={g} onSaved={() => setEditing(false)} />}
        <Action label="Archive goal" secondary onPress={() => confirm('Archive this goal?', () => void form.run(async () => {
          await api.goalService.archiveGoal(id); await cache.invalidateQueries({ queryKey: ['goals'] }); router.back()
        }))} />
      </>}
      {tab === 'Activities' && <Card title={`Linked activities (${activitiesCount})`}>
        {!activitiesCount && <Copy muted>No activities linked to this goal yet.</Copy>}
        {g.activities?.map((item, index) => <Copy key={item.id ?? index}>{item.title} · {item.category} · {item.durationMinutes} min</Copy>)}
        <Action label="Open Activities" secondary onPress={() => router.push('/activities')} />
      </Card>}
      {tab === 'Deep Work' && <Card title={`Linked Deep Work (${dwCount})`}>
        {!dwCount && <Copy muted>No Deep Work sessions linked to this goal yet.</Copy>}
        {g.deepWorkSessions?.map((item, index) => <Copy key={item.id ?? index}>
          {item.output || 'Deep Work'} · {item.actualDurationMinutes ?? item.plannedDurationMinutes} min
          {item.deepWorkScore !== undefined ? ` · Score ${item.deepWorkScore}/15` : ''}
          {item.startedAt ? ` · ${String(item.startedAt).slice(0, 10)}` : ''}
        </Copy>)}
        <Action label="Open Deep Work" secondary onPress={() => router.push('/deep-work')} />
      </Card>}
      {tab === 'History' && <Card title="Progress history">
        {!g.timeline?.length && <Copy muted>No progress history recorded yet.</Copy>}
        {g.timeline?.map((point, index) => <Copy key={point.id ?? index}>{point.date.slice(0, 10)} · {point.value} {g.metric} ({point.progress}%){point.source ? ` · ${point.source}` : ''}</Copy>)}
      </Card>}
      {tab === 'Updates' && <Card title="Recent updates">
        {!g.recentUpdates?.length && <Copy muted>No recent updates.</Copy>}
        {g.recentUpdates?.map((item, index) => <Copy key={item.id ?? index}>{String(item.date || '').slice(0, 10)} · {item.type ? `${item.type} Event Linked` : ''} · {item.title || ''}</Copy>)}
      </Card>}
      {tab === 'AI Insight' && <Card title="AI Goal Insight"><Feedback error={insight.error} loading={insight.isPending} />
        {insight.data && <>
          {insight.data.metadata?.fallbackUsed && <Badge label="Data-backed summary (AI offline)" tone="neutral" />}
          <Copy>{insight.data.summary}</Copy>
          {!!insight.data.priorityActions?.length && <><Copy muted>Priority Actions</Copy>{insight.data.priorityActions.map((item, index) => <Copy key={`pa-${index}`}>• {item}</Copy>)}</>}
          {!!insight.data.recommendations?.length && <><Copy muted>Recommendations</Copy>{insight.data.recommendations.map((item, index) => <Copy key={`rec-${index}`} muted>• {item}</Copy>)}</>}
        </>}
      </Card>}
    </>}
  </Screen>
}

const formatHms = (totalSeconds: number) => {
  const neg = totalSeconds < 0
  const abs = Math.abs(totalSeconds)
  const h = Math.floor(abs / 3600)
  const m = Math.floor((abs % 3600) / 60)
  const s = abs % 60
  return `${neg ? '-' : ''}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function DeepWork() {
  const router = useRouter()
  const cache = useQueryClient()
  const session = useQuery({ queryKey: ['deep-work', 'active'], queryFn: api.deepWorkService.getActiveSession })
  const progress = useQuery({ queryKey: ['deep-work', 'analytics'], queryFn: api.deepWorkService.getAnalytics })
  const history = useQuery({ queryKey: ['deep-work', 'history'], queryFn: () => api.deepWorkService.getHistory({ limit: 15 }) })
  const goals = useQuery({ queryKey: ['goals', 'deep-work-picker'], queryFn: () => api.goalService.getGoals({ status: 'Active' }) })
  const [minutes, setMinutes] = useState('25')
  const [startOutput, setStartOutput] = useState('')
  const [goalId, setGoalId] = useState('')
  const [output, setOutput] = useState('')
  const [now, setNow] = useState(Date.now)
  const [focusMode, setFocusMode] = useState(false)
  const [summaryModal, setSummaryModal] = useState(false)
  const [drillDay, setDrillDay] = useState<{ date: string; label: string } | null>(null)
  const drillLogs = useQuery({
    queryKey: ['deep-work', 'day', drillDay?.date],
    queryFn: () => api.deepWorkService.getHistory({ from: drillDay!.date, to: drillDay!.date, limit: 100 }),
    enabled: Boolean(drillDay?.date),
  })
  const action = useAction()
  useEffect(() => {
    if (session.data?.status !== 'ACTIVE') return
    const tick = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(tick)
  }, [session.data?.status])
  function update(work: () => Promise<unknown>) { void action.run(async () => {
    await work(); setNow(Date.now()); await cache.invalidateQueries({ queryKey: ['deep-work'] }); await cache.invalidateQueries({ queryKey: ['dashboard'] })
  }) }
  const record = session.data
  const elapsedMs = record ? Math.max(0, (record.lastPausedAt && record.status === 'PAUSED' ? Date.parse(record.lastPausedAt) : now) - Date.parse(record.startedAt) - (record.pausedDurationMs ?? record.pausedDurationMinutes * 60000)) : 0
  const plannedMs = (record?.plannedDurationMinutes ?? Number(minutes || 0)) * 60000
  const remainingSec = Math.ceil((plannedMs - elapsedMs) / 1000)
  const displayTime = formatHms(remainingSec)
  const timerPct = plannedMs > 0 ? Math.min(100, Math.round((elapsedMs / plannedMs) * 100)) : 0
  const togglePause = () => {
    if (record) update(() => record.status === 'PAUSED' ? api.deepWorkService.resumeSession(record.id) : api.deepWorkService.pauseSession(record.id))
  }
  const weeklyPts = progress.data?.weeklyHistory ?? []

  return <Screen title="Deep Work" subtitle="Protect time for focused execution.">
    <Action label="Weekly history" secondary onPress={() => router.push('/deep-work-history')} />
    <StatGrid>
      <StatTile label="Total Time Today" value={`${progress.data?.todayTotalMinutes ?? 0} min`} />
      <StatTile label="Current Streak" value={`${progress.data?.streakDays ?? 0} days`} badge={{ label: (progress.data?.streakDays ?? 0) > 0 ? 'Active' : 'Start', tone: (progress.data?.streakDays ?? 0) > 0 ? 'success' : 'neutral' }} />
      <StatTile label="Average Session" value={`${Math.round(progress.data?.averageSessionMinutes ?? 0)} min`} />
    </StatGrid>
    <Card title="Focus Timer">
      <View style={{ alignItems: 'center', gap: 12, paddingVertical: 6 }}>
        <CircularGauge
          value={record ? timerPct : 0}
          max={100}
          size={168}
          label={record ? (record.status === 'PAUSED' ? 'PAUSED' : 'FOCUSING') : 'READY'}
          centerText={displayTime}
          subText={record ? `${record.interruptions} int · ${record.pauseCount ?? 0} pauses` : `${minutes}m block`}
        />
      </View>
      <Feedback error={action.error || session.error} loading={session.isPending || action.busy} />
      {record ? <>
        {!!record.output && <Copy>Focus: {record.output}</Copy>}
        <Copy muted>{record.interruptions} interruptions · {record.pauseCount ?? 0} pauses</Copy>
        <Action label={record.status === 'PAUSED' ? 'Resume' : 'Pause'} disabled={action.busy} onPress={togglePause} />
        <Action label="Distraction-free focus" secondary onPress={() => setFocusMode(true)} />
        <Action label="Log interruption" disabled={action.busy} secondary onPress={() => update(() => api.deepWorkService.logInterruption(record.id))} />
        <Action label="Complete Focus Session" onPress={() => { setOutput(record.output ?? ''); setSummaryModal(true) }} />
      </> : <>
        <Choices options={['25', '50', '90', '120']} value={minutes} onChange={setMinutes} />
        <Field label="Custom duration (1–720 minutes)" value={minutes} onChangeText={setMinutes} keyboardType="number-pad" />
        <Field label="Focus description (optional)" value={startOutput} onChangeText={setStartOutput} placeholder="What are you shipping in this block?" />
        <Copy muted>Link Goal (optional)</Copy>
        {!goals.data?.data.length && <Action label="Create Goal ->" secondary onPress={() => router.push('/goals')} />}
        <Action label="No linked goal" secondary={Boolean(goalId)} onPress={() => setGoalId('')} />
        {goals.data?.data.map(g => <Action key={g.id} label={g.title} secondary={goalId !== g.id} onPress={() => setGoalId(g.id)} />)}
        <Action label="Start focus" disabled={action.busy || session.isPending || Number(minutes) < 1 || Number(minutes) > 720} onPress={() => update(async () => {
          await api.deepWorkService.startSession({ plannedDurationMinutes: Number(minutes), goalId: goalId || undefined, output: startOutput.trim() || undefined })
          setStartOutput('')
        })} />
      </>}
    </Card>
    {!!weeklyPts.length && <Card title="Weekly Focus Stats">
      <Copy muted>Tap any day bar to inspect completed focus logs.</Copy>
      <TrendChart
        unit="m"
        points={weeklyPts.map(d => ({ label: d.day, value: d.isFuture ? null : d.minutes }))}
        onSelect={idx => {
          const item = weeklyPts[idx]
          if (item && !item.isFuture && item.dateStr) setDrillDay({ date: item.dateStr, label: `${item.day} · ${item.dateStr}` })
        }}
      />
    </Card>}
    <Modal visible={focusMode && Boolean(record)} animationType="fade" presentationStyle="fullScreen" onRequestClose={() => setFocusMode(false)}>
      <Screen title="Distraction-free focus" subtitle={record?.status === 'PAUSED' ? 'Session Paused' : 'Focus Session Running'} topSafe>
        <Card title={displayTime}>
          <ProgressBar value={timerPct} />
          {!!record?.output && <Copy>{record.output}</Copy>}
          <Copy muted>{record?.interruptions ?? 0} interruptions · {record?.pauseCount ?? 0} pauses</Copy>
          <Feedback error={action.error} loading={action.busy} />
          <Action label={record?.status === 'PAUSED' ? 'Resume' : 'Pause'} disabled={action.busy} onPress={togglePause} />
          <Action label="Log interruption" secondary disabled={action.busy} onPress={() => record && update(() => api.deepWorkService.logInterruption(record.id))} />
          <Action label="Complete Focus Session" onPress={() => { setFocusMode(false); setOutput(record?.output ?? ''); setSummaryModal(true) }} />
          <Action label="Exit focus view" secondary onPress={() => setFocusMode(false)} />
        </Card>
      </Screen>
    </Modal>
    <ModalSheet visible={summaryModal && Boolean(record)} title="Session Summary" onClose={() => setSummaryModal(false)}>
      <Card title="Completed Block">
        <Copy>Elapsed: {formatHms(Math.floor(elapsedMs / 1000))}</Copy>
        <Copy muted>Interruptions: {record?.interruptions ?? 0} · Pauses: {record?.pauseCount ?? 0}</Copy>
        <Field label="Session output" value={output} onChangeText={setOutput} multiline />
        <Feedback error={action.error} loading={action.busy} />
        <Action label="Save & Complete" disabled={action.busy || !output.trim() || !record} onPress={() => record && update(async () => {
          await api.deepWorkService.completeSession(record.id, { output: output.trim() })
          setOutput(''); setSummaryModal(false)
        })} />
      </Card>
    </ModalSheet>
    <ModalSheet visible={Boolean(drillDay)} title={`Focus Logs · ${drillDay?.label ?? ''}`} onClose={() => setDrillDay(null)}>
      <Feedback error={drillLogs.error} loading={drillLogs.isPending} />
      {drillLogs.data?.data.length === 0 && <Card><Copy muted>No completed sessions on this day.</Copy></Card>}
      {drillLogs.data?.data.map(item => <Card key={item.id} title={item.output || 'Deep Work'}>
        <Copy>{new Date(item.startedAt).toLocaleTimeString()} · {item.actualDurationMinutes ?? item.plannedDurationMinutes} min</Copy>
        <Copy muted>Interruptions: {item.interruptions} · Score: {item.deepWorkScore}</Copy>
      </Card>)}
    </ModalSheet>
    <Card title="Recent Focus Log History">
      <Feedback error={history.error} loading={history.isPending} />
      {history.data?.data.map(item => <Card key={item.id} title={item.output || 'Deep Work'}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Badge label={item.status} tone={item.status === 'COMPLETED' ? 'success' : 'neutral'} />
          <Badge label={`${item.actualDurationMinutes ?? item.plannedDurationMinutes} min`} tone="accent" />
          {item.goal?.title && <Badge label={`Goal: ${item.goal.title}`} tone="neutral" />}
        </View>
        <Copy muted>{new Date(item.startedAt).toLocaleString()} · {item.interruptions} interruptions · {item.pauseCount ?? 0} pauses</Copy>
      </Card>)}
    </Card>
  </Screen>
}
