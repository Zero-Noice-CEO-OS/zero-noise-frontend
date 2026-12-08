import { useState } from 'react'
import { Alert, Share } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { formatPaise, organizationPlans, type OrganizationCycle, type OrganizationPlan, type OrganizationQuote } from '@zero-noise/api'
import { apiStatus } from '@zero-noise/api/transport'
import { api, useSession } from './session'
import { shareBytes } from './reports'
import { TrendBars } from './history-screens'
import { Action, Card, Choices, Copy, Feedback, Field, Screen, useAction } from './ui'

const teamsKey = ['workspace', 'teams']
function useTeamSelection() {
  const { team } = useLocalSearchParams<{ team?: string }>()
  const [selected, choose] = useState(team ?? '')
  const membership = useQuery({ queryKey: teamsKey, queryFn: api.v2Service.teams })
  const active = membership.data?.find(entry => entry.team.id === selected) ?? membership.data?.[0]
  return { membership, active, choose, teamId: active?.team.id ?? '' }
}

function TeamPicker({ selection }: { selection: ReturnType<typeof useTeamSelection> }) {
  const { membership, active, choose } = selection
  return <Card title="Your teams">
    <Feedback error={membership.error} loading={membership.isPending} />
    {membership.data?.length === 0 && <Copy muted>Join or create a team in Workspace Tools.</Copy>}
    {membership.data?.map(entry => <Action key={entry.team.id} label={`${entry.team.name} · ${entry.role}`} secondary={active?.team.id !== entry.team.id} onPress={() => choose(entry.team.id)} />)}
  </Card>
}

export function TeamTools() {
  const selection = useTeamSelection()
  const { teamId, active, choose } = selection
  const { user } = useSession()
  const router = useRouter()
  const cache = useQueryClient()
  const action = useAction()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [email, setEmail] = useState('')
  const [invitation, setInvitation] = useState<{ team: string; code: string }>()
  const [goal, setGoal] = useState('')
  const detail = useQuery({ queryKey: [...teamsKey, teamId], queryFn: () => api.v2Service.team(teamId), enabled: Boolean(teamId) })
  const goals = useQuery({ queryKey: ['goals', 'shareable'], queryFn: () => api.goalService.getGoals({ status: 'Active', limit: 50 }), enabled: Boolean(teamId) })
  const update = (change: () => Promise<unknown>) => void action.run(async () => { await change(); await cache.invalidateQueries({ queryKey: teamsKey }) })
  return <Screen title="Teams" subtitle="Manage your memberships and shared goals.">
    <Card title="Create or join a team">
      <Field label="Team name" value={name} onChangeText={setName} maxLength={100} />
      <Action label="Create team" disabled={!name.trim() || action.busy} onPress={() => update(async () => { choose((await api.v2Service.createTeam(name.trim())).id); setName('') })} />
      <Field label="Invitation code" value={code} onChangeText={setCode} maxLength={32} autoCapitalize="none" />
      <Action label="Join team" secondary disabled={!code.trim() || action.busy} onPress={() => update(async () => { choose((await api.v2Service.join(code.trim())).teamId); setCode('') })} />
      <Feedback error={action.error} loading={action.busy} />
    </Card>
    <TeamPicker selection={selection} />
    {teamId && <>
      <Action label="Coaching analytics" secondary onPress={() => router.push({ pathname: '/enterprise-analytics', params: { team: teamId } })} />
      {active?.role === 'Owner' && <><Action label="Team billing" secondary onPress={() => router.push({ pathname: '/organization-billing', params: { team: teamId } })} />
        <Card title="Invite by email">
          <Field label="Account email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <Action label="Create invitation" secondary disabled={!email.trim() || action.busy} onPress={() => update(async () => {
            setInvitation({ team: teamId, code: (await api.v2Service.invite(teamId, email.trim())).token }); setEmail('')
          })} />
          {invitation?.team === teamId && <><Copy>{invitation.code}</Copy><Action label="Share invitation code" secondary onPress={() => { void Share.share({ message: invitation.code }).catch(() => {}) }} /></>}
        </Card>
      </>}
      <Card title="Members"><Feedback error={detail.error} loading={detail.isPending} />
        {detail.data?.members.map(member => <Card key={member.userId} title={member.user.name}><Copy muted>{member.role}</Copy>
          {active?.role === 'Owner' && member.userId !== user?.id && <Action label="Remove member" secondary disabled={action.busy} onPress={() => Alert.alert(`Remove ${member.user.name}?`, undefined, [{ text: 'Cancel' }, { text: 'Remove', style: 'destructive', onPress: () => update(() => api.v2Service.removeTeamMember(teamId, member.userId)) }])} />}
        </Card>)}
      </Card>
      <Card title="Shared goals">
        {detail.data?.goals.map(item => <Copy key={item.id}>
          {item.title} · {item.progress}% · {item.status}
          {item._count ? ` · ${item._count.activities} activities · ${item._count.deepWorkSessions} focus` : ''}
        </Copy>)}
        <Feedback error={goals.error} loading={goals.isPending} />
        {goals.data?.data.filter(item => !detail.data?.goals.some(shared => shared.id === item.id)).map(item => <Action key={item.id} label={item.title} secondary={goal !== item.id} onPress={() => setGoal(item.id)} />)}
        <Action label="Share goal" secondary disabled={!goal || action.busy} onPress={() => update(async () => { await api.v2Service.shareGoal(teamId, goal); setGoal('') })} />
      </Card>
    </>}
  </Screen>
}

const defaultRange = () => ({ from: new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10), to: new Date().toISOString().slice(0, 10) })
const iso = /^\d{4}-\d{2}-\d{2}$/
const stat = (value: number | null, suffix = '') => value === null ? '—' : value.toLocaleString(undefined, { maximumFractionDigits: 2 }) + suffix

export function EnterpriseAnalytics() {
  const selection = useTeamSelection()
  const { teamId, active } = selection
  const router = useRouter()
  const action = useAction()
  const [range, setRange] = useState(defaultRange)
  const [draft, setDraft] = useState(range)
  const report = useQuery({ queryKey: ['enterprise', teamId, range], queryFn: () => api.organizationBilling.report(teamId, range.from, range.to), enabled: Boolean(teamId) })
  const denied = apiStatus(report.error) === 403
  const stats = report.data?.summary
  return <Screen title="Enterprise Coaching Analytics" subtitle="Team-level performance and execution trends.">
    <TeamPicker selection={selection} />
    {!!teamId && <Card title="Report period">
      <Field label="From (YYYY-MM-DD)" value={draft.from} onChangeText={from => setDraft({ ...draft, from })} />
      <Field label="To (YYYY-MM-DD)" value={draft.to} onChangeText={to => setDraft({ ...draft, to })} />
      <Action label="Apply dates" disabled={!iso.test(draft.from) || !iso.test(draft.to) || draft.from > draft.to} onPress={() => setRange(draft)} />
      <Feedback error={action.error || (denied ? undefined : report.error)} loading={action.busy || report.isPending} />
      {denied && <><Copy muted>Enterprise access is required for this team.</Copy>{active?.role === 'Owner' && <Action label="View organization plans" secondary onPress={() => router.push({ pathname: '/organization-billing', params: { team: teamId } })} />}</>}
      {report.data && <Action label="Share CSV report" secondary disabled={action.busy} onPress={() => void action.run(async () => {
        await shareBytes(await api.organizationBilling.exportBytes(teamId, range.from, range.to), `enterprise-${range.from}-to-${range.to}.csv`, 'text/csv')
      })} />}
    </Card>}
    {stats && report.data && <><Card title="Performance summary">
      <Copy>CEO score {stat(stats.ceoScore, ' / 100')} · Deep work {stat(stats.deepWorkHours, ' h')}</Copy>
      <Copy>Waste {stat(stats.wastePercent, '%')} · Shared goal completion {stat(stats.goalCompletionPercent, '%')}</Copy>
      <Copy muted>{report.data.members} members · {stats.completedGoals} of {stats.sharedGoals} shared goals complete</Copy>
      <Copy muted>7-day capability growth {stat(stats.capabilityGrowth, ' pts')}</Copy>
    </Card>
    <Card title="CEO score trend"><TrendBars maximum={100} points={report.data.days.map(day => ({ label: day.date, value: day.ceoScore }))} /></Card>
    <Card title="Capability trend"><TrendBars maximum={10} points={report.data.days.map(day => ({ label: day.date, value: day.capabilityScore }))} /></Card>
    <Card title="Daily performance">{[...report.data.days].reverse().map(day => <Copy key={day.date}>{day.date} · Score {stat(day.ceoScore)} · {stat(day.deepWorkHours, ' h')} · Waste {stat(day.wastePercent, '%')}</Copy>)}</Card></>}
  </Screen>
}

export function OrganizationBilling() {
  const selection = useTeamSelection()
  const { active, teamId, choose } = selection
  const cache = useQueryClient()
  const action = useAction()
  const [newTeamName, setNewTeamName] = useState('')
  const [plan, setPlan] = useState<OrganizationPlan>('Team')
  const [cycle, setCycle] = useState<OrganizationCycle>('monthly')
  const [seats, setSeats] = useState('')
  const [renewal, setRenewal] = useState('')
  const [quote, setQuote] = useState<{ id: string; data: OrganizationQuote }>()
  const [checkoutRes, setCheckoutRes] = useState<{ id: string; kind: string; checkoutId: string; amount: number }>()
  const [statusMsg, setStatusMsg] = useState('')
  const catalog = useQuery({ queryKey: ['organization-catalog'], queryFn: api.organizationBilling.catalog })
  const details = useQuery({ queryKey: ['organization-billing', teamId], queryFn: () => api.organizationBilling.details(teamId), enabled: active?.role === 'Owner' })
  const term = details.data?.subscription
  const price = catalog.data?.[plan]
  const id = `${teamId}:${plan}:${cycle}:${seats}`
  const ownedTeams = selection.membership.data?.filter(m => m.role === 'Owner') ?? []
  return <Screen title="Organization plans" subtitle="Team & Enterprise seat billing.">
    {ownedTeams.length === 0 && <Card title="Create your team">
      <Copy muted>Create a team to manage organization seats and billing.</Copy>
      <Field label="Team name" value={newTeamName} onChangeText={setNewTeamName} maxLength={100} />
      <Action label="Create team" disabled={!newTeamName.trim() || action.busy} onPress={() => void action.run(async () => {
        const created = await api.v2Service.createTeam(newTeamName.trim())
        setNewTeamName(''); choose(created.id); await cache.invalidateQueries({ queryKey: teamsKey })
      })} />
    </Card>}
    <TeamPicker selection={selection} />
    <Feedback error={catalog.error || details.error || action.error} loading={catalog.isPending || action.busy} />
    {!!statusMsg && <Card><Copy>{statusMsg}</Copy></Card>}
    {active && active.role !== 'Owner' && <Copy muted>Only the team owner can manage organization billing.</Copy>}
    {term && <Card title={`Current plan · ${term.plan}`}>
      <Copy>{term.billingCycle} · {term.seats} seats · {details.data?.members} members</Copy>
      <Copy muted>Expires {term.expiresAt.slice(0, 10)} · Renewal seats {term.renewalSeats ?? term.seats}</Copy>
      {details.data?.active && <><Field label="Seats at renewal" value={renewal} onChangeText={setRenewal} keyboardType="number-pad" />
        <Action label="Save renewal seats" secondary disabled={action.busy || !/^\d+$/.test(renewal)} onPress={() => void action.run(async () => {
          await api.organizationBilling.renewalSeats(teamId, Number(renewal)); setRenewal(''); await cache.invalidateQueries({ queryKey: ['organization-billing', teamId] })
        })} />
      </>}
    </Card>}
    <Card title="Compare plans">
      <Choices options={organizationPlans} value={plan} onChange={next => setPlan(next as OrganizationPlan)} />
      <Choices options={['monthly', 'yearly']} value={cycle} onChange={next => setCycle(next as OrganizationCycle)} />
      {price && <Copy muted>{formatPaise(price[cycle])} per seat · {price.minSeats}–{price.maxSeats} seats</Copy>}
      {active?.role === 'Owner' && <><Field label="Seats" value={seats} onChangeText={setSeats} keyboardType="number-pad" />
        <Action label="Get quote" secondary disabled={action.busy || !/^\d+$/.test(seats)} onPress={() => void action.run(async () => {
          setQuote({ id, data: await api.organizationBilling.quote(teamId, { plan, billingCycle: cycle, seats: Number(seats) }) })
        })} />
        {quote?.id === id && <Copy>Subtotal {formatPaise(quote.data.subtotal)} · Credit {formatPaise(quote.data.credit)} · Tax {formatPaise(quote.data.tax)} · Total {formatPaise(quote.data.amount)}</Copy>}
        <Action label="Start organization checkout" disabled={action.busy || !/^\d+$/.test(seats)} onPress={() => void action.run(async () => {
          const res = await api.organizationBilling.checkout(teamId, { plan, billingCycle: cycle, seats: Number(seats) })
          if (res.kind === 'credit') {
            const confirmed = await api.organizationBilling.confirm(teamId, { checkoutId: res.id })
            setStatusMsg(`Plan activated via credit · Invoice ${confirmed.invoice.invoiceNumber}`)
            await cache.invalidateQueries({ queryKey: ['organization-billing', teamId] })
          } else {
            setCheckoutRes({ id, kind: res.kind, checkoutId: res.id, amount: res.amount })
            setStatusMsg(`Checkout order created (${formatPaise(res.amount)}). Complete Razorpay checkout on the website or retry confirmation below.`)
          }
        })} />
        {checkoutRes?.id === id && checkoutRes.kind === 'razorpay' && <Action label="Confirm pending checkout" secondary disabled={action.busy} onPress={() => void action.run(async () => {
          const confirmed = await api.organizationBilling.confirm(teamId, { checkoutId: checkoutRes.checkoutId })
          setStatusMsg(`Confirmed · Invoice ${confirmed.invoice.invoiceNumber}`)
          setCheckoutRes(undefined)
          await cache.invalidateQueries({ queryKey: ['organization-billing', teamId] })
        })} />}
      </>}
    </Card>
  </Screen>
}
