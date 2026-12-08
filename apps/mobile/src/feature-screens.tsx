import { useEffect, useRef, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Alert, Pressable, ScrollView, Share, Text, TextInput, View, useWindowDimensions } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { LinearGradient } from 'expo-linear-gradient'
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Brain,
  Calendar,
  ClipboardCheck,
  Copy as CopyIcon,
  CreditCard,
  Database,
  HelpCircle,
  History as HistoryIcon,
  MessageCircle,
  Mic,
  Plus,
  RefreshCw,
  Send,
  Settings as SettingsIcon,
  Sparkles,
  Timer,
  Users,
  Video,
  Watch,
} from 'lucide-react-native'
import { CORE_SKILLS, type ReviewType, type Skill, type SkillEntry as SkillEntryRecord } from '@zero-noise/api'
import { roles } from '@zero-noise/core'
import { WorkspaceHeader } from './chrome'
import { api, useSession } from './session'
import { fontFamilies, radii } from './theme-tokens'
import { Action, Badge, BreakdownRow, Card, Choices, Copy, Feedback, Field, GlassSurface, ModalSheet, NoiseBanner, ProgressBar, RadarChart, Screen, StatGrid, StatTile, TrendChart, useAction, usePalette } from './ui'
import Reports from './reports'
import { VoiceInput } from './voice'
import { TrendBars } from './history-screens'

export function More() {
  const router = useRouter()
  const { colors } = usePalette()
  const { width } = useWindowDimensions()
  const cols = width >= 680 ? 4 : 3
  const tileBasis = `${Math.floor(96 / cols)}%` as `${number}%`

  const sections = [
    {
      title: 'Performance',
      items: [
        { label: 'Skills', href: '/skills', Icon: Brain },
        { label: 'Deep Work', href: '/deep-work', Icon: Timer },
        { label: 'Reviews', href: '/reviews', Icon: ClipboardCheck },
        { label: 'Analytics', href: '/progress', Icon: BarChart3 },
      ],
    },
    {
      title: 'Workspace',
      items: [
        { label: 'Notifications', href: '/notifications', Icon: Bell },
        { label: 'Teams', href: '/teams', Icon: Users },
        { label: 'Enterprise', href: '/enterprise-analytics', Icon: Activity },
        { label: 'Tools Hub', href: '/workspace-tools', Icon: Database },
        { label: 'Calendar', href: '/workspace-tools', Icon: Calendar },
        { label: 'Meetings', href: '/workspace-tools', Icon: Video },
        { label: 'Wearables', href: '/workspace-tools', Icon: Watch },
        { label: 'Benchmark', href: '/workspace-tools', Icon: Award },
        { label: 'Voice & WA', href: '/workspace-tools', Icon: MessageCircle },
      ],
    },
    {
      title: 'Account & Support',
      items: [
        { label: 'Settings', href: '/settings', Icon: SettingsIcon },
        { label: 'Subscription', href: '/subscription', Icon: CreditCard },
        { label: 'Resources', href: '/support', Icon: HelpCircle },
      ],
    },
  ] as const

  return (
    <Screen title="Your workspace" subtitle="Access your tools, insights, and preferences." topSafe header={<WorkspaceHeader />}>
      {sections.map((section) => (
        <View key={section.title} style={{ gap: 10 }}>
          <Text style={{ color: colors.text, fontFamily: fontFamilies.bold, fontSize: 16 }}>{section.title}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {section.items.map(({ label, href, Icon }) => (
              <Pressable
                key={label}
                accessibilityRole="button"
                onPress={() => router.push(href as '/skills')}
                style={({ pressed }) => ({
                  flexBasis: tileBasis,
                  flexGrow: 1,
                  maxWidth: width >= 680 ? '24%' : '32%',
                  opacity: pressed ? 0.78 : 1,
                })}
              >
                <GlassSurface variant="kpi" style={{ paddingVertical: 14, paddingHorizontal: 8, alignItems: 'center', gap: 8, minHeight: 92, justifyContent: 'center' }}>
                  <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.insetSurface, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={20} color={colors.accent} />
                  </View>
                  <Text numberOfLines={1} style={{ color: colors.text, fontFamily: fontFamilies.semibold, fontSize: 12, textAlign: 'center' }}>
                    {label}
                  </Text>
                </GlassSurface>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </Screen>
  )
}

export function Skills() {
  const router = useRouter()
  const cache = useQueryClient()
  const list = useQuery({ queryKey: ['skills'], queryFn: () => api.skillService.getSkills({ limit: 50 }) })
  const summary = useQuery({ queryKey: ['skills', 'summary'], queryFn: () => api.skillService.getSummary() })
  const [adding, setAdding] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState('')
  const [customName, setCustomName] = useState('')
  const [baseline, setBaseline] = useState('5')
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'Grid' | 'List'>('Grid')
  const action = useAction()
  const existingNames = new Set((list.data?.data ?? []).map(s => s.name.trim().toLowerCase()))
  const availablePresets = CORE_SKILLS.filter(n => !existingNames.has(n.toLowerCase()))
  const resolvedName = selectedPreset === 'Other...' ? customName.trim() : selectedPreset.trim()
  const isDuplicate = Boolean(resolvedName && existingNames.has(resolvedName.toLowerCase()))
  const filtered = (list.data?.data ?? []).filter(s => !search.trim() || s.name.toLowerCase().includes(search.trim().toLowerCase()))
  const compound = summary.data?.compoundIndex

  return <Screen title="Skills Matrix" subtitle="Track and benchmark your executive capabilities.">
    <Action label={adding ? 'Close form' : '+ Add skill'} onPress={() => setAdding(!adding)} />
    {adding && <Card title="New skill">
      <Copy muted>Choose a core executive skill or select Other...</Copy>
      <Choices options={[...availablePresets, 'Other...']} value={selectedPreset} onChange={setSelectedPreset} />
      {selectedPreset === 'Other...' && <Field label="Custom skill name" value={customName} onChangeText={setCustomName} />}
      <Field label="Baseline score (0–10)" value={baseline} onChangeText={setBaseline} keyboardType="decimal-pad" />
      {isDuplicate && <Copy muted>You already track a skill with this name.</Copy>}
      <Feedback error={action.error} loading={action.busy} />
      <Action label="Save skill" disabled={!resolvedName || isDuplicate || action.busy} onPress={() => void action.run(async () => {
        await api.skillService.createSkill({ name: resolvedName, baselineScore: Number(baseline || 5) })
        setSelectedPreset(''); setCustomName(''); setBaseline('5'); setAdding(false)
        await cache.invalidateQueries({ queryKey: ['skills'] })
      })} />
    </Card>}
    <Feedback error={list.error || summary.error} loading={list.isPending} />
    {summary.data && <StatGrid>
      <StatTile label="Capability Score" value={`${Number(summary.data.averageScore ?? 0).toFixed(1)} / 10`} progress={Number(summary.data.averageScore ?? 0) * 10} />
      <StatTile label="Total Tracked" value={String(summary.data.totalTracked ?? 0)} />
      <StatTile label="Monthly Growth" value={`${Number(summary.data.monthlyGrowth ?? 0) >= 0 ? '+' : ''}${Number(summary.data.monthlyGrowth ?? 0).toFixed(1)} Avg`} badge={{ label: Number(summary.data.monthlyGrowth ?? 0) >= 0 ? 'Growing' : 'Dip', tone: Number(summary.data.monthlyGrowth ?? 0) >= 0 ? 'success' : 'warn' }} />
    </StatGrid>}
    {!!summary.data?.topSkills?.length && <Card title="Capability Radar">
      {summary.data.topSkills.length >= 3 && <RadarChart axes={summary.data.topSkills.slice(0, 5).map(s => ({ label: s.name, value: Number(s.score ?? 0) }))} max={10} />}
      {summary.data.topSkills.slice(0, 5).map(s => <BreakdownRow key={s.name} label={s.name} value={Number(s.score ?? 0)} total={10} hint={`${Number(s.score ?? 0).toFixed(1)} / 10`} />)}
    </Card>}
    {compound && <Card title="Compound Index (7-Day Rolling)">
      <Badge label={compound.compoundingStatus} tone={compound.compoundingStatus === 'Compounding' ? 'success' : compound.compoundingStatus === 'Regressing' ? 'danger' : 'neutral'} />
      <Copy muted>Current 7d avg: {Number(compound.current7DayAvg ?? 0).toFixed(1)} · Previous: {compound.previous7DayAvg !== null && compound.previous7DayAvg !== undefined ? Number(compound.previous7DayAvg).toFixed(1) : 'Baseline'}</Copy>
      <TrendChart maximum={10} points={(compound.dailyBreakdown ?? []).map(d => ({ label: String(d.date ?? '').slice(5), value: d.score }))} />
    </Card>}
    <Card title="Filter & View">
      <Field label="Search skills" value={search} onChangeText={setSearch} />
      <Choices options={['Grid', 'List']} value={viewMode} onChange={v => setViewMode(v as 'Grid' | 'List')} />
    </Card>
    {filtered.map(skill => {
      const delta = Number((skill.currentScore - skill.baselineScore).toFixed(1))
      return <Card key={skill.id} title={skill.name}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <Badge label={`${skill.currentScore.toFixed(1)} / 10`} tone="accent" />
          <Badge label={`${delta >= 0 ? '+' : ''}${delta} vs baseline`} tone={delta >= 0 ? 'success' : 'warn'} />
        </View>
        {viewMode === 'Grid' && <ProgressBar value={skill.currentScore * 10} />}
        <Copy muted>Baseline {skill.baselineScore} / 10</Copy>
        <Action label="View skill" secondary onPress={() => router.push(`/skills/${skill.id}`)} />
      </Card>
    })}
  </Screen>
}

const skillDimensions = [
  ['speed', 'Speed', 'Execution velocity and decision turnaround'],
  ['quality', 'Quality', 'Craft, precision, and error-free output'],
  ['consistency', 'Consistency', 'Reliability under varying conditions'],
  ['depth', 'Depth', 'First-principles mastery and rigor'],
  ['retention', 'Retention', 'Long-term recall and pattern recognition'],
  ['application', 'Application', 'Real-world impact on business outcomes'],
  ['confidence', 'Confidence', 'Composure and conviction in high-stakes moments'],
] as const

function SkillEntry({ skill, latest }: { skill: Skill; latest?: SkillEntryRecord }) {
  const cache = useQueryClient()
  const router = useRouter()
  const action = useAction()
  const [name, setName] = useState(skill.name)
  const [logging, setLogging] = useState(false)
  const [notes, setNotes] = useState('')
  const [scores, setScores] = useState<Record<(typeof skillDimensions)[number][0], string>>({
    speed: String(latest?.speed ?? 5),
    quality: String(latest?.quality ?? 5),
    consistency: String(latest?.consistency ?? 5),
    depth: String(latest?.depth ?? 5),
    retention: String(latest?.retention ?? 5),
    application: String(latest?.application ?? 5),
    confidence: String(latest?.confidence ?? 5),
  })
  return <>
    <Card title="Capability Score">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Badge label={`${skill.currentScore.toFixed(1)} / 10`} tone="accent" />
        <Badge label="Active" tone="success" />
        <Badge label={CORE_SKILLS.some(c => c.toLowerCase() === skill.name.toLowerCase()) ? 'Predefined' : 'Custom'} tone="neutral" />
      </View>
      <ProgressBar value={skill.currentScore * 10} />
      <Copy muted>Baseline {skill.baselineScore} / 10 · Updated {skill.updatedAt.slice(0, 10)}</Copy>
      <Action label="+ Log skill entry" onPress={() => setLogging(true)} />
    </Card>
    <Card title="7 Capability Dimensions">
      <RadarChart
        axes={skillDimensions.map(([key, label]) => ({ label, value: latest ? latest[key] : Number(scores[key]) }))}
        max={10}
      />
      {skillDimensions.map(([key, label, desc]) => {
        const val = latest ? latest[key] : Number(scores[key])
        return <View key={key} style={{ gap: 2 }}>
          <BreakdownRow label={label} value={val} total={10} hint={`${val} / 10`} />
          <Copy muted>{desc}</Copy>
        </View>
      })}
    </Card>
    <Card title="Manage skill">
      <Field label="Skill name" value={name} onChangeText={setName} />
      <Action label="Rename skill" secondary disabled={action.busy || !name.trim()} onPress={() => void action.run(async () => { await api.skillService.updateSkill(skill.id, { name: name.trim() }); await cache.invalidateQueries({ queryKey: ['skills'] }) })} />
      <Action label="Archive skill" secondary disabled={action.busy} onPress={() => Alert.alert('Archive this skill?', undefined, [{ text: 'Cancel' }, { text: 'Archive', style: 'destructive', onPress: () => void action.run(async () => { await api.skillService.deleteSkill(skill.id); await cache.invalidateQueries({ queryKey: ['skills'] }); router.back() }) }])} />
    </Card>
    <ModalSheet visible={logging} title={`Log ${skill.name} Entry`} onClose={() => setLogging(false)}>
      <Card title="Scores (0–10)">
        {skillDimensions.map(([key, label]) => <Field key={key} label={`${label} (0–10)`} keyboardType="number-pad" value={scores[key]} onChangeText={value => setScores({ ...scores, [key]: value })} />)}
        <Field label="Notes" value={notes} onChangeText={setNotes} multiline />
        <Feedback error={action.error} loading={action.busy} />
        <Action label="Save entry" disabled={action.busy || skillDimensions.some(([key]) => !/^([0-9]|10)$/.test(scores[key]))} onPress={() => void action.run(async () => {
          const parsed = Object.fromEntries(skillDimensions.map(([key]) => [key, Number(scores[key])])) as Record<(typeof skillDimensions)[number][0], number>
          await api.skillService.logEntry(skill.id, { ...parsed, notes: notes.trim() }); setNotes(''); setLogging(false); await cache.invalidateQueries({ queryKey: ['skills'] })
        })} />
      </Card>
    </ModalSheet>
  </>
}

export function SkillDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const skill = useQuery({ queryKey: ['skills', 'detail', id], queryFn: () => api.skillService.getSkill(id) })
  const entries = useQuery({ queryKey: ['skills', 'entries', id], queryFn: () => api.skillService.getEntries(id, { limit: 20 }) })
  const latestEntry = entries.data?.data?.[0]
  return <Screen title={skill.data?.name ?? 'Skill details'}>
    <Feedback error={skill.error} loading={skill.isPending} />
    {skill.data && <SkillEntry skill={skill.data} latest={latestEntry} />}
    <Card title="Entry Logs History">
      <Feedback error={entries.error} loading={entries.isPending} />
      {!entries.data?.data.length && <Copy muted>No entries logged yet.</Copy>}
      {entries.data?.data.map(entry => {
        const avg = ((entry.speed + entry.quality + entry.consistency) / 3).toFixed(1)
        return <Card key={entry.id} title={entry.date.slice(0, 10)}>
          <Copy>Speed {entry.speed} · Quality {entry.quality} · Consistency {entry.consistency} · Avg {avg}/10</Copy>
          {!!entry.notes && <Copy muted>{entry.notes}</Copy>}
        </Card>
      })}
    </Card>
  </Screen>
}

const reviewTypes = ['Daily', 'Weekly', 'Monthly'] as const
const reflection = [['wins', 'What went well?'], ['misses', 'What could be better?'], ['achievement', 'Biggest achievement'], ['challenge', 'Biggest challenge'], ['lessons', 'One improvement'], ['tomorrowPriorities', 'Tomorrow’s priorities'], ['quickNote', 'Quick notes']] as const
const extractRecs = (raw: unknown) => {
  if (Array.isArray(raw)) return { recommendations: raw.filter((x): x is string => typeof x === 'string'), strengths: [] as string[], weaknesses: [] as string[], reflection: undefined as Record<string, unknown> | undefined, stats: undefined as Record<string, unknown> | undefined, motivationalMessage: '' }
  const obj = (raw && typeof raw === 'object' ? raw : {}) as { recommendations?: unknown; strengths?: unknown; weaknesses?: unknown; reflection?: Record<string, unknown>; stats?: Record<string, unknown>; motivationalMessage?: string }
  return {
    recommendations: Array.isArray(obj.recommendations) ? obj.recommendations.filter((x): x is string => typeof x === 'string') : [],
    strengths: Array.isArray(obj.strengths) ? obj.strengths.filter((x): x is string => typeof x === 'string') : [],
    weaknesses: Array.isArray(obj.weaknesses) ? obj.weaknesses.filter((x): x is string => typeof x === 'string') : [],
    reflection: obj.reflection,
    stats: obj.stats,
    motivationalMessage: typeof obj.motivationalMessage === 'string' ? obj.motivationalMessage : '',
  }
}

export function Reviews() {
  const router = useRouter()
  const { user } = useSession()
  const cache = useQueryClient()
  const [type, setType] = useState<ReviewType>('Daily')
  const [today] = useState(() => new Intl.DateTimeFormat('sv-SE', { timeZone: user?.timezone || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()))
  const [date, setDate] = useState(today)
  const [dateInput, setDateInput] = useState(date)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [draftReady, setDraftReady] = useState(false)
  const [saved, setSaved] = useState(false)
  const [editingLocked, setEditingLocked] = useState(false)
  const action = useAction()
  const legacyKey = `zero-noise.review.draft.${user?.id ?? ''}`
  const draftKey = `${legacyKey}.${date}`
  useEffect(() => {
    let active = true
    void AsyncStorage.getItem(draftKey).then(async data => {
      const source = data ?? (date === today ? await AsyncStorage.getItem(legacyKey) : null)
      if (active) setDraft(source ? JSON.parse(source) : {})
    }).catch(() => { if (active) setDraft({}) }).finally(() => { if (active) setDraftReady(true) })
    return () => { active = false }
  }, [draftKey, date, today, legacyKey])
  const list = useQuery({ queryKey: ['reviews', type], queryFn: () => api.reviewService.getReviews({ type, limit: 12 }) })
  const todayOverview = useQuery({ queryKey: ['dashboard', 'today'], queryFn: api.dashboardService.getTodayOverview })
  const weeklyOverview = useQuery({ queryKey: ['dashboard', 'weekly'], queryFn: api.dashboardService.getWeeklyOverview, enabled: type === 'Weekly' })
  const dayLog = useQuery({ queryKey: ['daily-logs', date], queryFn: () => api.dailyLogsService.getLogByDate(date).catch(() => null), enabled: type === 'Daily' })
  const currentDailyReview = type === 'Daily' ? list.data?.data.find(r => r.date.slice(0, 10) === date) : undefined
  const dailyRecs = currentDailyReview ? extractRecs(currentDailyReview.recommendations) : null
  const latestReview = list.data?.data[0]
  const latestRecs = latestReview ? extractRecs(latestReview.recommendations) : null
  const energyVal = draft.energy || (dayLog.data?.energy ? String(dayLog.data.energy) : '7')

  return <Screen title="Executive Reviews" subtitle="Daily reflection, weekly summaries, and monthly audits.">
    <Choices options={reviewTypes} value={type} onChange={next => { setType(next as ReviewType); setEditingLocked(false) }} />
    {type === 'Daily' && <Card title="Live Scores & Summary">
      <StatGrid>
        <StatTile label="CEO Score" value={`${todayOverview.data?.ceoScore ?? '—'} / 100`} />
        <StatTile label="Energy Level" value={`${dayLog.data?.energy ?? todayOverview.data?.morningCheckIn?.energy ?? '—'} / 10`} />
        <StatTile label="Deep Work" value={`${todayOverview.data?.deepWorkSummary.totalMinutes ?? 0} min`} />
        <StatTile label="Activities" value={String(todayOverview.data?.activitiesSummary.count ?? 0)} />
      </StatGrid>
    </Card>}
    {type === 'Weekly' && weeklyOverview.data && <StatGrid>
      <StatTile label="Avg CEO Score" value={`${weeklyOverview.data.weeklyCeoScore} / 100`} />
      <StatTile label="Deep Work Logged" value={`${weeklyOverview.data.weeklyFocusTime} min`} />
      <StatTile label="Goals Advanced" value={String(weeklyOverview.data.weeklyGoalProgress?.length ?? 0)} />
      <StatTile label="Skills Practiced" value={String(weeklyOverview.data.weeklySkillPracticeCount)} />
    </StatGrid>}
    {type === 'Monthly' && latestRecs?.stats && <StatGrid>
      <StatTile label="Deep Work Hours" value={String(latestRecs.stats.deepWorkHours ?? '—')} />
      <StatTile label="Goals Status" value={String(latestRecs.stats.goalsCompleted ?? '—')} />
      <StatTile label="Avg Skill Growth" value={String(latestRecs.stats.avgSkillGrowth ?? '—')} />
      <StatTile label="Classification" value={String(latestRecs.stats.classification ?? 'Executive')} />
    </StatGrid>}
    <Card title={type === 'Daily' ? 'Daily reflection' : `${type} review`}>
      <Field label="Review date (YYYY-MM-DD)" value={dateInput} onChangeText={setDateInput} />
      <Action label={date === dateInput ? 'Date selected' : 'Use this date'} secondary disabled={date === dateInput || !/^\d{4}-\d{2}-\d{2}$/.test(dateInput) || action.busy} onPress={() => {
        setSaved(false); setDraftReady(false); setEditingLocked(false); setDate(dateInput)
      }} />
      {type === 'Daily' && currentDailyReview && !editingLocked ? <>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Badge label="Review submitted · Locked" tone="success" />
        </View>
        <Copy>{currentDailyReview.summary}</Copy>
        {!!dailyRecs?.strengths.length && <><Copy muted>Strengths</Copy>{dailyRecs.strengths.map((s, i) => <Copy key={`s-${i}`}>• {s}</Copy>)}</>}
        {!!dailyRecs?.recommendations.length && <><Copy muted>Recommendations</Copy>{dailyRecs.recommendations.map((s, i) => <Copy key={`r-${i}`} muted>• {s}</Copy>)}</>}
        {!!dailyRecs?.motivationalMessage && <Copy muted>{dailyRecs.motivationalMessage}</Copy>}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Action label="Regenerate" secondary disabled={action.busy} onPress={() => void action.run(async () => {
            await api.reviewService.generateReview('Daily', date, dailyRecs?.reflection as Record<string, unknown>)
            await cache.invalidateQueries({ queryKey: ['reviews'] })
          })} />
          {date === today && <Action label="Edit Reflection" secondary onPress={() => {
            const prev = dailyRecs?.reflection ?? {}
            setDraft(Object.fromEntries(Object.entries(prev).map(([k, v]) => [k, String(v ?? '')])))
            setEditingLocked(true)
          }} />}
          <Action label="View Details" onPress={() => router.push({ pathname: '/review-detail', params: { id: currentDailyReview.id } })} />
        </View>
      </> : <>
        {type === 'Daily' && <>
          <Copy muted>Mood / Mind State</Copy>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
            <Action label="Optimal (9)" secondary={energyVal !== '9'} onPress={() => { setSaved(false); setDraft(p => ({ ...p, energy: '9' })) }} />
            <Action label="Steady (7)" secondary={energyVal !== '7'} onPress={() => { setSaved(false); setDraft(p => ({ ...p, energy: '7' })) }} />
            <Action label="Drained (4)" secondary={energyVal !== '4'} onPress={() => { setSaved(false); setDraft(p => ({ ...p, energy: '4' })) }} />
          </View>
          {reflection.map(([key, label]) => <Field key={key} label={label} value={draft[key] ?? ''} editable={draftReady} multiline onChangeText={value => { setSaved(false); setDraft(previous => ({ ...previous, [key]: value })) }} />)}
          <VoiceInput context="reflection" onTranscript={text => { setSaved(false); setDraft(current => ({ ...current, wins: current.wins ? `${current.wins}\n${text}` : text })) }} />
          <Action label={saved ? 'Draft saved' : 'Save draft'} secondary disabled={!draftReady || action.busy} onPress={() => void action.run(async () => { await AsyncStorage.setItem(draftKey, JSON.stringify(draft)); setSaved(true) })} />
        </>}
        <Feedback error={action.error} loading={action.busy} />
        <Action label={type === 'Daily' ? 'Submit reflection' : 'Generate review'} disabled={action.busy || date !== dateInput || (type === 'Daily' && !draftReady)} onPress={() => void action.run(async () => {
          const payload = type === 'Daily' ? { ...draft, energy: Number(energyVal) } : undefined
          await api.reviewService.generateReview(type, date, payload)
          if (type === 'Daily') { setDraft({}); setSaved(false); setEditingLocked(false); await AsyncStorage.multiRemove(date === today ? [draftKey, legacyKey] : [draftKey]).catch(() => {}) }
          await cache.invalidateQueries({ queryKey: ['reviews'] })
        })} />
      </>}
    </Card>
    <Reports />
    <Feedback error={list.error} loading={list.isPending} />
    <Card title={type === 'Daily' ? 'Journal History' : `${type} Reviews`}>
      {!list.data?.data.length && <Copy muted>No {type.toLowerCase()} reviews yet.</Copy>}
      {list.data?.data.map(item => {
        const recs = extractRecs(item.recommendations)
        return <Card key={item.id} title={item.date.slice(0, 10)}>
          <Copy>{item.summary}</Copy>
          {!!recs.strengths.length && <Copy muted>Wins: {recs.strengths.slice(0, 2).join(' · ')}</Copy>}
          {!!recs.weaknesses.length && <Copy muted>Bottlenecks: {recs.weaknesses.slice(0, 2).join(' · ')}</Copy>}
          {!!recs.recommendations.length && recs.recommendations.slice(0, 2).map((text, index) => <Copy key={index} muted>• {text}</Copy>)}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {type === 'Daily' && <Action label="Load date" secondary onPress={() => { setDateInput(item.date.slice(0, 10)); setDate(item.date.slice(0, 10)); setEditingLocked(false) }} />}
            <Action label="Details ->" secondary onPress={() => router.push({ pathname: '/review-detail', params: { id: item.id } })} />
          </View>
        </Card>
      })}
    </Card>
  </Screen>
}

export function ReviewDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const review = useQuery({ queryKey: ['reviews', 'detail', id], queryFn: () => api.reviewService.getReview(id), enabled: Boolean(id) })
  const data = review.data
  const detail = data ? extractRecs(data.recommendations) : null
  const reflectionKeys = reflection.filter(([k]) => k !== 'quickNote')
  return <Screen title={data ? `${data.type} Review · ${data.date.slice(0, 10)}` : 'Review details'}>
    <Feedback error={review.error} loading={review.isPending && Boolean(id)} />
    {data && detail && <>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Badge label="Locked Review" tone="success" />
        <Badge label={data.type} tone="accent" />
      </View>
      <Card title="AI Coach Summary">
        <Copy>{data.summary}</Copy>
        {!!detail.motivationalMessage && <Copy muted>{detail.motivationalMessage}</Copy>}
      </Card>
      {!!detail.strengths.length && <Card title="Wins & Accomplishments">
        {detail.strengths.map((text, index) => <Copy key={index}>• {text}</Copy>)}
      </Card>}
      {!!detail.recommendations.length && <Card title="Recommendations">
        {detail.recommendations.map((text, index) => <Copy key={index} muted>• {text}</Copy>)}
      </Card>}
      {detail.reflection && <Card title="Your Reflection">
        {reflectionKeys.map(([key, label]) => <Card key={key} title={label}><Copy>{String(detail.reflection?.[key] || '—')}</Copy></Card>)}
      </Card>}
      {detail.stats && <Card title="Metrics Snapshot">
        <StatGrid>
          {Object.entries(detail.stats).filter(([, value]) => typeof value === 'number' || typeof value === 'string').map(([label, value]) => (
            <StatTile key={label} label={label.replace(/([A-Z])/g, ' $1')} value={String(value)} />
          ))}
        </StatGrid>
      </Card>}
      <Reports path={`/reviews/${data.id}/export`} filename={`zero-noise-${data.type.toLowerCase()}-review-${data.date.slice(0, 10)}`} />
    </>}
  </Screen>
}

const suggestedPrompts = [
  'Summarize my day',
  'How can I improve focus?',
  'Analyse my goals',
  'Analyse my skill growth',
  'Review my deep work',
  'What should I prioritize?',
] as const

function FormattedCoachMessage({ content }: { content: string }) {
  const lines = content.split('\n')
  return <View style={{ gap: 4 }}>
    {lines.map((line, i) => {
      const trimmed = line.trim()
      if (!trimmed) return null
      const clean = trimmed.replace(/\*\*(.+?)\*\*/g, '$1')
      return <Copy key={i}>{clean}</Copy>
    })}
  </View>
}

export function Coach() {
  const router = useRouter()
  const cache = useQueryClient()
  const { colors, mode: themeMode } = usePalette()
  const scrollRef = useRef<ScrollView>(null)
  const [chatId, setChatId] = useState('')
  const [prompt, setPrompt] = useState('')
  const [title, setTitle] = useState('')
  const [chatSearch, setChatSearch] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [voiceOpen, setVoiceOpen] = useState(false)
  const [mode, setMode] = useState<'Chat' | 'Morning' | 'Review' | 'Strategic'>('Chat')
  const [contextOpen, setContextOpen] = useState(false)
  const [failedPrompt, setFailedPrompt] = useState('')
  const [analysis, setAnalysis] = useState<Awaited<ReturnType<typeof api.aiService.getStrategicAdvice>>>()
  const action = useAction()
  const chats = useQuery({ queryKey: ['coach', 'chats'], queryFn: api.aiService.getUserChats })
  const usage = useQuery({ queryKey: ['coach', 'usage'], queryFn: api.aiService.getUsage })
  const messages = useQuery({ queryKey: ['coach', 'messages', chatId], queryFn: () => api.aiService.getChatMessages(chatId), enabled: Boolean(chatId) })
  const advice = useQuery({ queryKey: ['coach', 'advice', mode], enabled: mode === 'Morning' || mode === 'Review', staleTime: 120000, refetchOnWindowFocus: false,
    queryFn: mode === 'Morning' ? api.aiService.getMorningCoachAdvice : api.aiService.getDailyReviewAdvice })
  const strategic = useQuery({ queryKey: ['coach', 'strategic-status'], queryFn: api.aiService.getStrategicStatus })
  const contextSummary = useQuery({ queryKey: ['dashboard', 'summary'], queryFn: api.dashboardService.getSummary, enabled: contextOpen })
  const contextToday = useQuery({ queryKey: ['dashboard', 'today'], queryFn: api.dashboardService.getTodayOverview, enabled: contextOpen })

  const active = chats.data?.find(chat => chat.id === chatId)
  const usageCount = usage.data?.count ?? 0
  const usageLimit = usage.data?.limit ?? 5
  const atLimit = Boolean(usage.data && usageCount >= usageLimit)
  const filteredChats = (chats.data ?? []).filter(c => !chatSearch.trim() || (c.title || 'Conversation').toLowerCase().includes(chatSearch.trim().toLowerCase()))

  async function createChat(initialTitle?: string) {
    const chat = await api.aiService.createUserChat(initialTitle)
    setChatId(chat.id)
    setTitle(chat.title || initialTitle || '')
    await cache.invalidateQueries({ queryKey: ['coach', 'chats'] })
    return chat.id as string
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim()
    if (!trimmed || atLimit) return
    setFailedPrompt('')
    try {
      const id = chatId || await createChat(trimmed.slice(0, 48))
      const history = (messages.data ?? []).slice(-12).map(m => `${m.role}: ${m.content}`)
      await api.aiService.getChatCoach(trimmed, history.length ? history : undefined, id)
      if (active && (!active.title || /^Chat \d+$|^New AI Coach Session$/i.test(active.title))) {
        await api.aiService.renameUserChat(id, trimmed.slice(0, 48)).catch(() => {})
      }
      setPrompt('')
      await cache.invalidateQueries({ queryKey: ['coach'] })
    } catch (err) {
      setFailedPrompt(trimmed)
      throw err
    }
  }

  const msgList = messages.data ?? []
  const lastAssistantIdx = [...msgList].reverse().findIndex(m => m.role !== 'user')
  const lastAssistantRealIdx = lastAssistantIdx >= 0 ? msgList.length - 1 - lastAssistantIdx : -1

  useEffect(() => {
    if (msgList.length > 0) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120)
    }
  }, [msgList.length])

  const composer = (
    <View style={{ paddingHorizontal: 14, paddingTop: 8, paddingBottom: 10, borderTopWidth: 1, borderTopColor: colors.borderSubtle, backgroundColor: themeMode === 'dark' ? 'rgba(8, 28, 44, 0.96)' : 'rgba(255, 255, 255, 0.96)' }}>
      {atLimit && (
        <Pressable accessibilityRole="button" onPress={() => router.push('/subscription')} style={{ marginBottom: 6 }}>
          <Text style={{ color: colors.error, fontFamily: fontFamilies.semibold, fontSize: 12 }}>Daily AI limit reached · Tap to upgrade →</Text>
        </Pressable>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New chat"
          disabled={action.busy}
          onPress={() => void action.run(() => createChat())}
          style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.insetSurface, borderWidth: 1, borderColor: colors.borderSubtle, alignItems: 'center', justifyContent: 'center' }}
        >
          <Plus size={18} color={colors.accent} />
        </Pressable>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.insetSurface, borderRadius: 22, borderWidth: 1, borderColor: colors.borderSubtle, paddingHorizontal: 12, minHeight: 44, maxHeight: 110 }}>
          <TextInput
            value={prompt}
            onChangeText={setPrompt}
            placeholder="Message your AI Coach..."
            placeholderTextColor={colors.mutedText}
            multiline
            style={{ flex: 1, color: colors.text, fontFamily: fontFamilies.medium, fontSize: 15, paddingVertical: 8 }}
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Voice dictation" onPress={() => setVoiceOpen(true)} style={{ padding: 6 }}>
            <Mic size={18} color={colors.accent} />
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          disabled={!prompt.trim() || action.busy || atLimit}
          onPress={() => void action.run(() => sendMessage(prompt))}
          style={{ opacity: !prompt.trim() || action.busy || atLimit ? 0.45 : 1 }}
        >
          <LinearGradient colors={colors.buttonGradient} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
            <Send size={18} color={themeMode === 'dark' ? '#04121F' : '#FFFFFF'} />
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  )

  return (
    <Screen noScroll topSafe ambient="coach" header={<WorkspaceHeader />} footer={composer}>
      <View style={{ gap: 8, paddingTop: 4, paddingBottom: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Sparkles size={20} color={colors.accent} />
            <Text style={{ color: colors.text, fontFamily: fontFamilies.extrabold, fontSize: 22 }}>AI Coach</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Pressable accessibilityRole="button" onPress={() => setHistoryOpen(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.surfaceTranslucent, borderWidth: 1, borderColor: colors.borderSubtle }}>
              <HistoryIcon size={14} color={colors.accent} />
              <Text style={{ color: colors.text, fontFamily: fontFamilies.semibold, fontSize: 12 }}>History</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => setContextOpen(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.surfaceTranslucent, borderWidth: 1, borderColor: colors.borderSubtle }}>
              <Database size={14} color={colors.accent} />
              <Text style={{ color: colors.text, fontFamily: fontFamilies.semibold, fontSize: 12 }}>Context</Text>
            </Pressable>
          </View>
        </View>

        <Choices
          options={['Chat', 'Morning', 'Review', strategic.data?.eligible === false ? 'Strategic (Locked)' : 'Strategic']}
          value={mode === 'Strategic' && strategic.data?.eligible === false ? 'Strategic (Locked)' : mode}
          onChange={v => setMode(v.startsWith('Strategic') ? 'Strategic' : v as typeof mode)}
        />

        {usage.data && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ color: colors.secondaryText, fontFamily: fontFamilies.mono, fontSize: 11.5 }}>{usageCount}/{usageLimit} req</Text>
            <View style={{ flex: 1 }}>
              <ProgressBar value={usageCount} max={Math.max(1, usageLimit)} tone={atLimit ? 'danger' : 'accent'} />
            </View>
          </View>
        )}
      </View>

      <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 10, paddingBottom: 16 }} style={{ flex: 1 }}>
        {(mode === 'Morning' || mode === 'Review') && <Card title={`${mode} Coach Snapshot`}>
          <Feedback error={advice.error} loading={advice.isPending} />
          {advice.data && <><Copy>{advice.data.summary}</Copy>
            {Array.isArray(advice.data.recommendations) && advice.data.recommendations.map((item: string, index: number) => <Copy muted key={index}>• {item}</Copy>)}
          </>}
        </Card>}

        {mode === 'Strategic' && <Card title="Strategic Coach">
          <Feedback error={strategic.error || action.error} loading={strategic.isPending || action.busy} />
          {strategic.data && <>
            <ProgressBar value={strategic.data.loggedDays} max={Math.max(1, strategic.data.requiredDays)} />
            <Copy muted>{strategic.data.loggedDays} of {strategic.data.requiredDays} logged days</Copy>
            {!strategic.data.eligible && <Action label={`Log ${Math.max(1, strategic.data.requiredDays - strategic.data.loggedDays)} more days · Complete Morning Check-in`} secondary compact onPress={() => router.push('/home')} />}
          </>}
          {strategic.data?.eligible && <Action label="Run strategic analysis" compact disabled={action.busy || atLimit} onPress={() => void action.run(async () => {
            setAnalysis(await api.aiService.getStrategicAdvice()); await cache.invalidateQueries({ queryKey: ['coach', 'usage'] })
          })} />}
          {analysis && !('locked' in analysis) && <>
            <Copy>{analysis.summary}</Copy>
            {!!analysis.recommendations.length && <><Copy muted>Recommendations</Copy>{analysis.recommendations.map((item, index) => <Copy key={`r-${index}`}>• {item}</Copy>)}</>}
            {!!analysis.priorityActions.length && <><Copy muted>Priority Actions</Copy>{analysis.priorityActions.map((item, index) => <Copy key={`p-${index}`}>• {item}</Copy>)}</>}
          </>}
        </Card>}

        <Feedback error={chats.error || messages.error || action.error} loading={chats.isPending || action.busy} />

        {msgList.length === 0 && (
          <View style={{ gap: 10, paddingTop: 10 }}>
            <Card title="Try a prompt">
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {suggestedPrompts.map(chip => <Action key={chip} label={chip} secondary compact disabled={action.busy || atLimit} onPress={() => void action.run(() => sendMessage(chip))} />)}
              </View>
            </Card>
          </View>
        )}

        {msgList.map((message, index) => {
          const isUser = message.role === 'user'
          return (
            <View key={message.id || index} style={{ alignItems: isUser ? 'flex-end' : 'flex-start' }}>
              {isUser ? (
                <LinearGradient colors={colors.buttonGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ maxWidth: '85%', borderRadius: radii.bubble, paddingHorizontal: 14, paddingVertical: 11 }}>
                  <Text style={{ color: themeMode === 'dark' ? '#04121F' : '#FFFFFF', fontFamily: fontFamilies.medium, fontSize: 14.5, lineHeight: 21 }}>
                    {message.content}
                  </Text>
                </LinearGradient>
              ) : (
                <GlassSurface variant="card" style={{ maxWidth: '92%', borderRadius: radii.bubble, padding: 14, gap: 8 }}>
                  <FormattedCoachMessage content={message.content} />
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ color: colors.mutedText, fontFamily: fontFamilies.mono, fontSize: 11 }}>
                      {message.createdAt ? new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'AI Coach'}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <Pressable accessibilityRole="button" accessibilityLabel="Copy message" onPress={() => { void Share.share({ message: message.content }).catch(() => {}) }} style={{ padding: 4 }}>
                        <CopyIcon size={15} color={colors.secondaryText} />
                      </Pressable>
                      {index === lastAssistantRealIdx && (
                        <Pressable accessibilityRole="button" accessibilityLabel="Regenerate response" disabled={action.busy || atLimit} onPress={() => {
                          const prevUser = [...msgList].slice(0, index).reverse().find(m => m.role === 'user')
                          if (prevUser) void action.run(() => sendMessage(prevUser.content))
                        }} style={{ padding: 4 }}>
                          <RefreshCw size={15} color={colors.accent} />
                        </Pressable>
                      )}
                    </View>
                  </View>
                </GlassSurface>
              )}
            </View>
          )
        })}
        {!!failedPrompt && <Action label="Retry failed message" secondary compact disabled={action.busy} onPress={() => void action.run(() => sendMessage(failedPrompt))} />}
      </ScrollView>

      <ModalSheet visible={historyOpen} title="Conversations" onClose={() => setHistoryOpen(false)}>
        <Action label="+ New chat" disabled={action.busy} onPress={() => void action.run(async () => { await createChat(); setHistoryOpen(false) })} />
        <Field label="Search conversations" value={chatSearch} onChangeText={setChatSearch} />
        {filteredChats.map(chat => (
          <Action key={chat.id} label={chat.title || 'Conversation'} secondary={chatId !== chat.id} onPress={() => { setChatId(chat.id); setTitle(chat.title || ''); setHistoryOpen(false) }} />
        ))}
        {active && <Card title="Selected chat">
          <Field label="Rename chat" value={title} onChangeText={setTitle} />
          <Action label="Save title" secondary disabled={!title.trim() || action.busy} onPress={() => void action.run(async () => { await api.aiService.renameUserChat(chatId, title.trim()); await cache.invalidateQueries({ queryKey: ['coach', 'chats'] }) })} />
          <Action label="Delete chat" secondary disabled={action.busy} onPress={() => Alert.alert('Delete this chat?', undefined, [{ text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: () => void action.run(async () => { await api.aiService.deleteUserChat(chatId); setChatId(''); setHistoryOpen(false); await cache.invalidateQueries({ queryKey: ['coach', 'chats'] }) }) }])} />
        </Card>}
      </ModalSheet>

      <ModalSheet visible={contextOpen} title="Workspace Context" onClose={() => setContextOpen(false)}>
        <Card title="Live Context Grounding">
          <Feedback error={contextSummary.error || contextToday.error} loading={contextSummary.isPending || contextToday.isPending} />
          {contextSummary.data && <Copy>
            CEO Score {contextSummary.data.currentCeoScore} · {contextSummary.data.todayActivitiesCount} activities · {contextSummary.data.todayDeepWorkSessionsCount} focus sessions · {contextSummary.data.currentGoalsCount} active goals
          </Copy>}
          {contextToday.data && <Copy muted>
            Deep Work today: {contextToday.data.deepWorkSummary.totalMinutes} min · Morning Check-in: {contextToday.data.morningCheckIn ? 'Completed' : 'Pending'}
          </Copy>}
        </Card>
      </ModalSheet>

      <ModalSheet visible={voiceOpen} title="Voice Dictation" onClose={() => setVoiceOpen(false)}>
        <Card title="Dictate to AI Coach">
          <VoiceInput context="coach" onTranscript={(t) => { setPrompt(t); setVoiceOpen(false) }} />
        </Card>
      </ModalSheet>
    </Screen>
  )
}

export function Progress() {
  const router = useRouter()
  const summary = useQuery({ queryKey: ['dashboard', 'summary'], queryFn: api.dashboardService.getSummary })
  const analytics = useQuery({ queryKey: ['dashboard', 'analytics'], queryFn: api.dashboardService.getAnalytics })
  const week = useQuery({ queryKey: ['dashboard', 'weekly'], queryFn: api.dashboardService.getWeeklyOverview })
  const activitySummary = useQuery({ queryKey: ['activities', 'summary'], queryFn: () => api.activityService.getSummary() })
  const data = analytics.data
  const totalDist = Object.values(data?.activityDistribution ?? {}).reduce((sum, v) => sum + v, 0)
  const compound = summary.data?.compoundIndex
  return <Screen title="Performance overview" subtitle="Your execution, focus and capability trends.">
    <Feedback error={analytics.error || week.error || summary.error} loading={analytics.isPending || week.isPending} />
    <NoiseBanner
      detected={activitySummary.data?.noiseAlerts?.noiseDetected}
      recommendation={activitySummary.data?.noiseAlerts?.recommendation}
      wastePercentage={activitySummary.data?.noiseAlerts?.noisePercentage}
    />
    {week.data && <StatGrid>
      <StatTile label="Weekly CEO Score" value={`${week.data.weeklyCeoScore} / 100`} progress={week.data.weeklyCeoScore} />
      <StatTile label="Weekly Focus" value={`${week.data.weeklyFocusTime} min`} detail={`${week.data.weeklyActivities.count} activities · ${week.data.weeklySkillPracticeCount} skill entries`} />
    </StatGrid>}
    {compound && <Card title="Compound Index (7-Day Rolling)">
      <Badge label={compound.compoundingStatus} tone={compound.compoundingStatus === 'Compounding' ? 'success' : compound.compoundingStatus === 'Regressing' ? 'danger' : 'neutral'} />
      <Copy muted>Current 7d avg: {Number(compound.current7DayAvg ?? 0).toFixed(1)} · Previous: {compound.previous7DayAvg !== null && compound.previous7DayAvg !== undefined ? Number(compound.previous7DayAvg).toFixed(1) : 'Baseline'}</Copy>
      <TrendChart maximum={10} points={(compound.dailyBreakdown ?? []).map(item => ({ label: String(item.date ?? '').slice(5), value: item.score }))} />
    </Card>}
    {data && <>
      <Card title="CEO Score Trend"><TrendChart maximum={100} points={data.ceoScoreTrend.map(item => ({ label: item.date.slice(5), value: item.score }))} /></Card>
      <Card title="Capability Growth"><TrendChart maximum={10} points={data.capabilityTrend.map(item => ({ label: item.date.slice(5), value: item.score }))} /></Card>
      <Card title="Deep Work Trend"><TrendChart unit="m" points={data.deepWorkTrend.map(item => ({ label: item.date.slice(5), value: item.minutes }))} /></Card>
      <Card title="Goal Progress">
        {!data.goalTrend.length && <Copy muted>No active goals.</Copy>}
        {data.goalTrend.map((item, index) => <BreakdownRow key={index} label={item.title} value={item.progress} total={100} hint={`${item.progress}%`} />)}
        <Action label="Open Goals" secondary onPress={() => router.push('/goals')} />
      </Card>
      <Card title="Activity Distribution">
        {!Object.keys(data.activityDistribution).length && <Copy muted>No activities logged yet.</Copy>}
        {Object.entries(data.activityDistribution).map(([label, value]) => <BreakdownRow key={label} label={label} value={value} total={Math.max(1, totalDist)} hint={`${value} min`} />)}
      </Card>
      <Card title="Skill Distribution">
        {!data.skillDistribution.length && <Copy muted>No skills tracked yet.</Copy>}
        {data.skillDistribution.map(item => <BreakdownRow key={item.name} label={item.name} value={item.currentScore} total={10} hint={`${item.currentScore} / 10 · ${item.entryCount} entries`} />)}
      </Card>
    </>}
  </Screen>
}

export function Notifications() {
  const cache = useQueryClient()
  const action = useAction()
  const { colors } = usePalette()
  const list = useQuery({ queryKey: ['notifications', 'list'], queryFn: () => api.notificationService.getNotifications({ limit: 30 }), refetchInterval: 30000 })
  function update(change: () => Promise<unknown>) { void action.run(async () => { await change(); await cache.invalidateQueries({ queryKey: ['notifications'] }) }) }
  return <Screen title="Notifications" subtitle="Alerts, reminders, and executive nudges."><Feedback error={list.error || action.error} loading={list.isPending} />
    <Action label="Mark all as read" secondary compact disabled={action.busy} onPress={() => update(api.notificationService.markAllRead)} />
    {list.data?.data.length === 0 && <Card><Copy muted>No notifications yet.</Copy></Card>}
    {list.data?.data.map(item => {
      const unread = item.status === 'UNREAD'
      return (
        <GlassSurface
          key={item.id}
          variant={unread ? 'featured' : 'kpi'}
          style={{ padding: 14, gap: 6, borderColor: unread ? colors.accent : colors.borderSubtle }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
              <Bell size={16} color={unread ? colors.accent : colors.mutedText} />
              <Text numberOfLines={1} style={{ color: colors.text, fontFamily: fontFamilies.bold, fontSize: 14.5, flex: 1 }}>
                {item.title}
              </Text>
            </View>
            <Text style={{ color: colors.mutedText, fontFamily: fontFamilies.mono, fontSize: 11 }}>
              {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
          <Copy muted={!unread}>{item.message}</Copy>
          {unread && <Action label="Mark as read" secondary compact disabled={action.busy} onPress={() => update(() => api.notificationService.markRead(item.id))} />}
        </GlassSurface>
      )
    })}
  </Screen>
}
