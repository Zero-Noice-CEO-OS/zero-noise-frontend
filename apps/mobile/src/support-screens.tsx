import { useState } from 'react'
import { Linking, Pressable, Text, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Activity,
  BookOpen,
  Bug,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  Compass,
  FileText,
  Headphones,
  Info,
  Lightbulb,
  Newspaper,
  Shield,
  Sparkles,
} from 'lucide-react-native'
import type { BlogArticle } from '@zero-noise/api'
import { webUrl } from '@zero-noise/config'
import { api } from './session'
import { fontFamilies } from './theme-tokens'
import { Action, Badge, Card, Choices, Copy, Feedback, Field, GlassSurface, Screen, useAction, usePalette } from './ui'

const publicPages = [
  ['Blog', 'blog', Newspaper],
  ['Help Center', 'help', Headphones],
  ['FAQs', 'faq', CircleHelp],
  ['Documentation', 'documentation', BookOpen],
  ['Features', 'features-info', Sparkles],
  ['About ZERO NOISE', 'about', Info],
  ['Release notes', 'release-notes', FileText],
  ['Roadmap', 'roadmap', Compass],
  ['Security', 'security', Shield],
  ['Privacy Policy', 'privacy', Shield],
  ['Terms of Service', 'terms', FileText],
] as const

const webSlugForType: Record<string, string> = {
  blog: 'blog',
  help: 'help',
  faq: 'faq',
  documentation: 'documentation',
  'features-info': 'features',
  about: 'about',
  'release-notes': 'release-notes',
  roadmap: 'roadmap',
  security: 'security',
  privacy: 'privacy',
  terms: 'terms',
}

export function Support() {
  const router = useRouter()
  const { colors } = usePalette()
  const supportItems = [
    { type: 'contact', label: 'Contact support', Icon: Headphones },
    { type: 'bug', label: 'Report a bug', Icon: Bug },
    { type: 'features', label: 'Feature requests', Icon: Lightbulb },
    { type: 'status', label: 'Service status', Icon: Activity },
  ] as const

  return <Screen title="Resources" subtitle="Support, documentation, blog, and platform policies." brand>
    <View style={{ gap: 10 }}>
      <Text style={{ color: colors.text, fontFamily: fontFamilies.bold, fontSize: 16 }}>Support</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {supportItems.map(({ type, label, Icon }) => (
          <Pressable key={type} accessibilityRole="button" onPress={() => router.push({ pathname: '/resource', params: { type } })} style={{ flexBasis: '47%', flexGrow: 1 }}>
            <GlassSurface variant="kpi" style={{ padding: 14, alignItems: 'center', gap: 8 }}>
              <Icon size={20} color={colors.accent} />
              <Text style={{ color: colors.text, fontFamily: fontFamilies.semibold, fontSize: 13, textAlign: 'center' }}>{label}</Text>
            </GlassSurface>
          </Pressable>
        ))}
      </View>
    </View>
    <View style={{ gap: 10 }}>
      <Text style={{ color: colors.text, fontFamily: fontFamilies.bold, fontSize: 16 }}>Knowledge, Blog & Legal</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {publicPages.map(([label, type, Icon]) => (
          <Pressable key={type} accessibilityRole="button" onPress={() => router.push({ pathname: '/resource', params: { type } })} style={{ flexBasis: '47%', flexGrow: 1 }}>
            <GlassSurface variant="kpi" style={{ padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Icon size={18} color={colors.accent} />
              <Text numberOfLines={1} style={{ color: colors.text, fontFamily: fontFamilies.semibold, fontSize: 13, flex: 1 }}>{label}</Text>
            </GlassSurface>
          </Pressable>
        ))}
      </View>
    </View>
  </Screen>
}

export function Resource() {
  const { type } = useLocalSearchParams<{ type?: string }>()
  if (type === 'contact') return <Contact />
  if (type === 'bug') return <ReportBug />
  if (type === 'features') return <FeatureRequests />
  if (type === 'status') return <Status />
  if (type === 'blog') return <Blog />
  if (type === 'faq') return <FaqScreen />
  if (type === 'help') return <HelpScreen />
  if (type === 'documentation') return <DocumentationScreen />
  if (type && type in infoContent) return <InfoPage type={type as keyof typeof infoContent} />
  return <Support />
}

function WebFallback({ slug }: { slug: string }) {
  return <Action label="Open on website" secondary onPress={() => { void Linking.openURL(`${webUrl}${slug}/`) }} />
}

const blogCategories = ['productivity', 'ai', 'startup', 'technology', 'business'] as const

function Blog() {
  const [category, setCategory] = useState<string>('productivity')
  const [query, setQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [selected, setSelected] = useState<BlogArticle | null>(null)
  const articles = useQuery({
    queryKey: ['blog', category, appliedQuery],
    queryFn: () => api.publicResources.blog({ category, q: appliedQuery || undefined }),
  })
  if (selected) {
    return <Screen title={selected.title} subtitle={selected.publishedAt ? new Date(selected.publishedAt).toLocaleDateString() : undefined}>
      <Action label="Back to Blog" secondary onPress={() => setSelected(null)} />
      <Card>
        {selected.category && <Badge label={selected.category} tone="accent" />}
        <Copy>{selected.description}</Copy>
        {!!selected.content && <Copy>{selected.content}</Copy>}
        {selected.url && <Action label="Read original article" secondary onPress={() => { void Linking.openURL(selected.url!) }} />}
      </Card>
      <WebFallback slug={`blog/${selected.slug}`} />
    </Screen>
  }
  return <Screen title="ZERO NOISE Blog" subtitle="Essays on executive focus, AI leverage, and deep work.">
    <Card title="Explore">
      <Choices options={blogCategories} value={category} onChange={setCategory} />
      <Field label="Search articles" value={query} onChangeText={setQuery} onSubmitEditing={() => setAppliedQuery(query.trim())} />
      <Action label="Search" secondary onPress={() => setAppliedQuery(query.trim())} />
    </Card>
    <Feedback error={articles.error} loading={articles.isPending} />
    {articles.data?.length === 0 && <Card><Copy muted>No articles found for this filter.</Copy></Card>}
    {articles.data?.map(article => (
      <Card key={article.id || article.slug} title={article.title}>
        <Copy muted>{new Date(article.publishedAt).toLocaleDateString()}{typeof article.source === 'object' ? ` · ${article.source?.name ?? ''}` : article.source ? ` · ${article.source}` : ''}</Copy>
        <Copy>{article.description}</Copy>
        <Action label="Read article" secondary onPress={() => setSelected(article)} />
      </Card>
    ))}
    <WebFallback slug="blog" />
  </Screen>
}

const faqItems = [
  { q: 'What is ZERO NOISE CEO OS?', a: 'ZERO NOISE is an executive operating system that combines daily planning, activity value scoring, Deep Work timing, capability tracking, goal alignment, and AI coaching.' },
  { q: 'How is the CEO Score calculated?', a: 'Your CEO Score (0–100) combines execution value, Deep Work minutes, morning check-in energy, discipline, capability practice, and evening reflection.' },
  { q: 'How do AI Coach limits work?', a: 'Free tier includes 5 AI prompts/day, Starter includes 20/day, and Founder Pro, Founder Elite, and Lifetime Founder include unlimited AI Coach prompts.' },
  { q: 'Can I export my executive reviews and data?', a: 'Yes. Every Daily, Weekly, and Monthly review can be exported and shared in PDF, CSV, or JSON format from Reviews or Settings -> Data & Export.' },
  { q: 'How do Teams and Enterprise Analytics work?', a: 'Team Owners can invite members, share goals, and manage seat billing. Enterprise teams unlock team-wide CEO Score, Deep Work, waste, and capability trend reports.' },
] as const

function FaqScreen() {
  const [search, setSearch] = useState('')
  const [openKey, setOpenKey] = useState<string | null>(faqItems[0].q)
  const { colors } = usePalette()
  const items = faqItems.filter(i => !search.trim() || `${i.q} ${i.a}`.toLowerCase().includes(search.trim().toLowerCase()))
  return <Screen title="Frequently Asked Questions" subtitle="Answers to common questions about ZERO NOISE.">
    <Field label="Search FAQs" value={search} onChangeText={setSearch} />
    {items.map(item => {
      const expanded = openKey === item.q
      return (
        <GlassSurface key={item.q} variant="card" style={{ padding: 16, gap: 8 }}>
          <Pressable accessibilityRole="button" onPress={() => setOpenKey(expanded ? null : item.q)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <Text style={{ color: colors.text, fontFamily: fontFamilies.bold, fontSize: 15, flex: 1 }}>{item.q}</Text>
            {expanded ? <ChevronUp size={18} color={colors.accent} /> : <ChevronDown size={18} color={colors.mutedText} />}
          </Pressable>
          {expanded && <Copy muted>{item.a}</Copy>}
        </GlassSurface>
      )
    })}
    <WebFallback slug="faq" />
  </Screen>
}

const helpTopics = [
  { title: 'Getting Started & Morning Check-In', body: 'Start each day on the Home tab with your Morning Check-In: log energy (1–10), up to 3 top priorities, main skill, and risks.' },
  { title: 'Logging Activities & Noise Alerts', body: 'Categorize work across Build, Sell, Lead, Learn, Maintain, and Waste. Noise Alerts trigger when Maintain + Waste time rises too high.' },
  { title: 'Deep Work & Distraction-Free Mode', body: 'Start timed blocks (25–120m or custom), link a Goal, track interruptions, and log your session output upon completion.' },
  { title: 'Billing & Subscriptions', body: 'Compare plans on the Subscription screen, calculate prorated upgrades, and download HTML invoices for your records.' },
] as const

function HelpScreen() {
  const router = useRouter()
  return <Screen title="Help Center" subtitle="Guides and support channels for your workspace.">
    {helpTopics.map(t => <Card key={t.title} title={t.title}><Copy>{t.body}</Copy></Card>)}
    <Card title="Need direct assistance?">
      <Action label="Contact support" onPress={() => router.push({ pathname: '/resource', params: { type: 'contact' } })} />
      <Action label="Report a bug" secondary onPress={() => router.push({ pathname: '/resource', params: { type: 'bug' } })} />
      <WebFallback slug="help" />
    </Card>
  </Screen>
}

const docSections = [
  { title: '1. Daily Command Center', body: 'Tracks CEO Score, Deep Work today, Energy Level, Top Priority, Capability Score, Focus Streak, and Compound Index.' },
  { title: '2. Activity Intelligence', body: 'Auto-categorizes work with AI, calculates Average Value Score (1–5), and surfaces weekly output & category ratios.' },
  { title: '3. Capability Engine (Skills Matrix)', body: 'Benchmarks executive skills across 7 dimensions: Speed, Quality, Consistency, Depth, Retention, Application, and Confidence.' },
  { title: '4. Goal System', body: 'Supports Daily, Weekly, Monthly, Quarterly, Annual, and 12-Year Vision horizons with pace calculation and linked execution.' },
  { title: '5. AI Coach & Strategic Mode', body: 'Provides Morning, Review, Chat, and Strategic Coaching grounded in your live workspace metrics.' },
  { title: '6. Workspace Integrations', body: 'Connects WhatsApp commands, Calendar .ics imports, Meeting transcript summaries, Apple Health sleep XML, and Oura Ring.' },
] as const

function DocumentationScreen() {
  const [query, setQuery] = useState('')
  const filtered = docSections.filter(s => !query.trim() || `${s.title} ${s.body}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <Screen title="Documentation" subtitle="Reference manual for ZERO NOISE CEO OS.">
    <Field label="Search documentation" value={query} onChangeText={setQuery} />
    {filtered.map(s => <Card key={s.title} title={s.title}><Copy>{s.body}</Copy></Card>)}
    <WebFallback slug="documentation" />
  </Screen>
}

const infoContent = {
  'features-info': {
    title: 'ZERO NOISE Features',
    subtitle: 'Built for high-leverage founders and executives.',
    sections: [
      { heading: 'Daily Command Center', body: 'Unified CEO Score, energy tracking, and top-priority clarity.' },
      { heading: 'Deep Work Timer', body: 'Distraction-free focus blocks, interruption logging, and goal attribution.' },
      { heading: 'Capability Engine', body: '7-dimension skill tracking with 7-day rolling Compound Index.' },
      { heading: 'AI Coach & Reviews', body: 'Morning briefings, daily/weekly/monthly audits, and strategic analysis.' },
    ],
  },
  about: {
    title: 'About ZERO NOISE',
    subtitle: 'Clarity over busyness.',
    sections: [
      { heading: 'Our Mission', body: 'ZERO NOISE helps founders eliminate low-value noise, protect deep execution time, and compound leadership capability every week.' },
      { heading: 'Executive Operating System', body: 'Designed around measurable leverage rather than endless to-do lists.' },
    ],
  },
  'release-notes': {
    title: 'Release Notes',
    subtitle: 'Recent platform and mobile updates.',
    sections: [
      { heading: 'Mobile Feature Parity & Native Push', body: 'Added full dashboard analytics, interactive trend charts, skills 7-dimension breakdown, AI Coach prompt chips, store receipt verification, and native push notifications.' },
      { heading: 'Teams & Enterprise Analytics', body: 'Team seat billing, shared goals, and team-level CEO Score & capability trend exports.' },
    ],
  },
  roadmap: {
    title: 'Product Roadmap',
    subtitle: 'What we are building next.',
    sections: [
      { heading: 'In Progress', body: 'App Store & Google Play production release, enhanced wearable automations, and offline-first sync.' },
      { heading: 'Vote on Features', body: 'Visit Feature Requests in Resources to suggest and upvote upcoming capabilities.' },
    ],
  },
  security: {
    title: 'Security',
    subtitle: 'How ZERO NOISE protects your workspace.',
    sections: [
      { heading: 'Authentication & Tokens', body: 'Rotating refresh tokens, SecureStore encrypted mobile credential storage, and OTP-verified password/email changes.' },
      { heading: 'Data Isolation', body: 'Strict per-user and per-team authorization checks on every API endpoint.' },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Your executive data belongs to you.',
    sections: [
      { heading: 'Data Usage', body: 'Workspace logs, reflections, and goals are used solely to power your analytics, reviews, and AI Coach.' },
      { heading: 'Account Deletion', body: 'You can permanently delete your account and associated data anytime from Settings -> Security.' },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'Terms governing use of ZERO NOISE.',
    sections: [
      { heading: 'Subscriptions & Billing', body: 'Paid plans renew according to the selected billing cycle unless auto-renew is turned off or cancelled prior to renewal.' },
      { heading: 'Acceptable Use', body: 'Use ZERO NOISE in compliance with applicable laws and organizational policies.' },
    ],
  },
} as const

function InfoPage({ type }: { type: keyof typeof infoContent }) {
  const page = infoContent[type]
  return <Screen title={page.title} subtitle={page.subtitle}>
    {page.sections.map(s => <Card key={s.heading} title={s.heading}><Copy>{s.body}</Copy></Card>)}
    <WebFallback slug={webSlugForType[type] ?? type} />
  </Screen>
}

function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [done, setDone] = useState(false)
  const action = useAction()
  return <Screen title="Contact support"><Card>
    <Field label="Name" value={form.name} onChangeText={name => setForm({ ...form, name })} />
    <Field label="Email" value={form.email} onChangeText={email => setForm({ ...form, email })} autoCapitalize="none" keyboardType="email-address" />
    <Field label="Subject" value={form.subject} onChangeText={subject => setForm({ ...form, subject })} />
    <Field label="Message" multiline value={form.message} onChangeText={message => setForm({ ...form, message })} />
    <Feedback error={action.error} loading={action.busy} />
    {done && <Copy>Message sent.</Copy>}
    <Action label="Send message" disabled={done || action.busy || !Object.values(form).every(value => value.trim())} onPress={() => void action.run(async () => {
      if (!(await api.publicResources.contact(form)).success) throw new Error('Support could not receive your message. Try again.')
      setDone(true)
    })} />
  </Card></Screen>
}

function ReportBug() {
  const [form, setForm] = useState({ category: 'Dashboard', priority: 'Medium', description: '', expected: '', actual: '' })
  const [done, setDone] = useState(false)
  const action = useAction()
  return <Screen title="Report a bug"><Card>
    <Choices options={['Dashboard', 'AI Coach', 'Timer', 'Auth']} value={form.category} onChange={category => setForm({ ...form, category })} />
    <Choices options={['Low', 'Medium', 'High']} value={form.priority} onChange={priority => setForm({ ...form, priority })} />
    <Field label="Description" value={form.description} onChangeText={description => setForm({ ...form, description })} multiline />
    <Field label="Expected behavior" value={form.expected} onChangeText={expected => setForm({ ...form, expected })} multiline />
    <Field label="Actual behavior" value={form.actual} onChangeText={actual => setForm({ ...form, actual })} multiline />
    <Feedback error={action.error} loading={action.busy} />
    {done && <Copy>Bug report submitted.</Copy>}
    <Action label="Submit report" disabled={done || action.busy || !Object.values(form).every(value => value.trim())} onPress={() => void action.run(async () => { await api.publicResources.reportBug(form); setDone(true) })} />
  </Card></Screen>
}

function FeatureRequests() {
  const cache = useQueryClient()
  const action = useAction()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('All')
  const [order, setOrder] = useState('Most popular')
  const requests = useQuery({ queryKey: ['feature-requests'], queryFn: api.publicResources.featureRequests })
  const matching = (requests.data ?? []).filter(item => status === 'All' || item.status === status)
  matching.sort((a, b) => order === 'Most popular' ? b.votes - a.votes : b.id.localeCompare(a.id))
  return <Screen title="Feature requests">
    <Card title="Suggest a feature"><Field label="Title" value={title} onChangeText={setTitle} />
      <Field label="Description" value={description} onChangeText={setDescription} multiline />
      <Feedback error={requests.error || action.error} loading={requests.isPending || action.busy} />
      <Action label="Submit suggestion" disabled={!title.trim() || action.busy} onPress={() => void action.run(async () => {
        await api.publicResources.suggestFeature({ title: title.trim(), description: description.trim() }); setTitle(''); setDescription(''); await cache.invalidateQueries({ queryKey: ['feature-requests'] })
      })} />
    </Card>
    <Choices options={['All', ...new Set((requests.data ?? []).map(item => item.status))]} value={status} onChange={setStatus} />
    <Choices options={['Most popular', 'Newest']} value={order} onChange={setOrder} />
    {matching.map(item => <Card key={item.id} title={item.title}><Copy muted>{item.status}</Copy><Copy>{item.description}</Copy>
      <Action label={`Vote · ${item.votes}`} secondary disabled={action.busy} onPress={() => void action.run(async () => { await api.publicResources.voteForFeature(item.id); await cache.invalidateQueries({ queryKey: ['feature-requests'] }) })} />
    </Card>)}
  </Screen>
}

function Status() {
  const health = useQuery({ queryKey: ['service-status'], queryFn: ({ signal }) => api.publicResources.health(signal) })
  return <Screen title="Service status">
    <Card title="Live API health">
      <Feedback error={health.error} loading={health.isFetching} />
      {health.data && <>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Badge label={`Status: ${health.data.status}`} tone={health.data.status === 'ok' ? 'success' : 'warn'} />
          <Badge label={`Uptime ${Math.round(health.data.uptime)}s`} tone="neutral" />
        </View>
        <Copy muted>Checked {new Date(health.data.timestamp).toLocaleString()}</Copy>
      </>}
      <Action label="Refresh status" secondary disabled={health.isFetching} onPress={() => { void health.refetch() }} />
    </Card>
    <Card title="Active Modules">
      {['Core API & Auth', 'Executive Dashboard & Analytics', 'Deep Work & Activity Engine', 'AI Coach & Reviews', 'Notifications & Native Push'].map(mod => (
        <View key={mod} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Copy>{mod}</Copy>
          <Badge label="Operational" tone="success" />
        </View>
      ))}
    </Card>
  </Screen>
}
