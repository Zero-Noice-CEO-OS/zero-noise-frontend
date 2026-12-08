import { useState } from 'react'
import { Alert, Linking, View } from 'react-native'
import { useRouter } from 'expo-router'
import * as DocumentPicker from 'expo-document-picker'
import { File } from 'expo-file-system'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { passwordRules, PRICING_TIERS, roles, type User } from '@zero-noise/core'
import { formatPaise } from '@zero-noise/api'
import { webUrl } from '@zero-noise/config'
import { readAppleHealthSleep } from '@zero-noise/api/apple-health-import'
import Reports, { shareBytes } from './reports'
import { DevicePushSettings } from './native-push'
import { isStoreBillingActivated, purchaseNativePlan, restoreNativePurchases, STORE_PRODUCT_IDS, supportsNativeStore } from './store-billing'
import { VoiceInput } from './voice'
import { api, useSession } from './session'
import { Action, Badge, Card, Choices, Copy, Feedback, Field, ProgressBar, Screen, useAction, usePalette } from './ui'

function Profile({ user }: { user: User }) {
  const { setUser } = useSession()
  const [name, setName] = useState(user.name)
  const [mobileNumber, setMobile] = useState(user.mobileNumber || '')
  const [timezone, setTimezone] = useState(user.timezone)
  const [role, setRole] = useState(user.role)
  const action = useAction()
  return <Card title="Profile">
    <Field label="Full name" value={name} onChangeText={setName} />
    <Copy muted>{user.email}</Copy>
    <Field label="Mobile number" value={mobileNumber} onChangeText={setMobile} keyboardType="phone-pad" />
    <Field label="Time zone" value={timezone} onChangeText={setTimezone} />
    <Choices options={roles} value={role} onChange={setRole} />
    <Feedback error={action.error} loading={action.busy} />
    <Action label="Save profile" disabled={action.busy || !name.trim() || !timezone.trim()} onPress={() => void action.run(async () => {
      const profile = await api.userService.updateProfile({ name: name.trim(), mobileNumber: mobileNumber.trim(), timezone: timezone.trim(), role })
      setUser(profile)
    })} />
  </Card>
}

function Security() {
  const { logout } = useSession()
  const action = useAction()
  const [oldPassword, setOldPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [code, setCode] = useState('')
  const [verify, setVerify] = useState(false)
  const [deleteText, setDeleteText] = useState('')
  return <><Card title="Change password">
    {verify ? <Field label="Email verification code" value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} /> : <>
      <Field label="Current password" value={oldPassword} onChangeText={setOldPassword} secureTextEntry />
      <Field label="New password" value={password} onChangeText={setPassword} secureTextEntry />
      <Field label="Confirm new password" value={confirmation} onChangeText={setConfirmation} secureTextEntry />
    </>}
    <Action label={verify ? 'Confirm password change' : 'Send code'} disabled={action.busy || (verify ? !/^\d{6}$/.test(code) : !oldPassword || !Object.values(passwordRules(password, confirmation)).every(Boolean))} onPress={() => void action.run(async () => {
      if (!verify) { await api.userService.changePassword({ oldPassword, newPassword: password }); setVerify(true); return }
      await api.userService.verifyChangePassword(code); await logout()
    })} />
  </Card><Card title="Delete account">
    <Copy muted>This permanently deletes your ZERO NOISE account. Type DELETE to continue.</Copy>
    <Field label="Confirmation" value={deleteText} onChangeText={setDeleteText} autoCapitalize="characters" />
    <Action label="Delete account" secondary disabled={action.busy || deleteText !== 'DELETE'} onPress={() => Alert.alert('Permanently delete this account?', undefined, [{ text: 'Cancel' }, { text: 'Delete account', style: 'destructive', onPress: () => void action.run(async () => { await api.userService.deleteAccount(); await logout() }) }])} />
  </Card><Feedback error={action.error} loading={action.busy} /></>
}

export function Settings() {
  const { user, setUser } = useSession()
  const cache = useQueryClient()
  const { mode, setMode } = usePalette()
  const prefs = useQuery({ queryKey: ['preferences'], queryFn: api.userService.getPreferences })
  const notifPrefs = useQuery({ queryKey: ['notification-preferences'], queryFn: api.notificationService.getPreferences })
  const action = useAction()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [requested, setRequested] = useState(false)
  const [tab, setTab] = useState('Profile')
  const [dayStart, setDayStart] = useState('')
  const [dayEnd, setDayEnd] = useState('')
  return <Screen title="Settings">
    <Choices options={['Profile', 'Notifications', 'Appearance', 'Security', 'Data & Export']} value={tab} onChange={setTab} />
    <Feedback error={action.error} loading={action.busy} />
    {tab === 'Profile' && user && <Profile user={user} />}
    {tab === 'Notifications' && <>
      <Card title="Notification channels">
        <Feedback error={prefs.error} loading={prefs.isPending} />
        {prefs.data && ([['reminderEnabled', 'Scheduled reminders'], ['notificationEnabled', 'System notifications'], ['aiEnabled', 'AI executive recommendations']] as const).map(([key, label]) => <Action key={key}
          label={`${label} · ${prefs.data[key] ? 'On' : 'Off'}`} secondary disabled={action.busy} onPress={() => void action.run(async () => {
            await api.userService.updatePreferences({ [key]: !prefs.data?.[key] }); await cache.invalidateQueries({ queryKey: ['preferences'] })
          })} />)}
        {prefs.data && <>
          <Copy muted>Active day window: {prefs.data.dayStart || '06:00'} – {prefs.data.dayEnd || '22:00'}</Copy>
          <Field label="Day start (HH:MM)" value={dayStart} placeholder={prefs.data.dayStart || '06:00'} onChangeText={setDayStart} />
          <Field label="Day end (HH:MM)" value={dayEnd} placeholder={prefs.data.dayEnd || '22:00'} onChangeText={setDayEnd} />
          <Action label="Save active window" secondary disabled={action.busy || (!/^\d{2}:\d{2}$/.test(dayStart) && !/^\d{2}:\d{2}$/.test(dayEnd))} onPress={() => void action.run(async () => {
            await api.userService.updatePreferences({
              ...(dayStart ? { dayStart } : {}),
              ...(dayEnd ? { dayEnd } : {}),
            })
            setDayStart(''); setDayEnd('')
            await cache.invalidateQueries({ queryKey: ['preferences'] })
          })} />
        </>}
        <Action label="Send test notification" secondary disabled={action.busy} onPress={() => void action.run(async () => { await api.notificationService.sendTest(); await cache.invalidateQueries({ queryKey: ['notifications'] }) })} />
        <DevicePushSettings />
      </Card>
      <Card title="Reminder types">
        <Feedback error={notifPrefs.error} loading={notifPrefs.isPending} />
        {notifPrefs.data && ([
          ['morningReminder', 'Morning Check-in reminder'],
          ['eveningReminder', 'Evening Reflection reminder'],
          ['weeklyReminder', 'Weekly Executive Review'],
          ['monthlyReminder', 'Monthly Executive Audit'],
          ['goalReminder', 'Goal pace & deadline alerts'],
          ['deepWorkReminder', 'Deep Work focus reminders'],
        ] as const).map(([key, label]) => <Action key={key}
          label={`${label} · ${notifPrefs.data[key] ? 'On' : 'Off'}`} secondary disabled={action.busy} onPress={() => void action.run(async () => {
            await api.notificationService.updatePreferences({ [key]: !notifPrefs.data?.[key] })
            await cache.invalidateQueries({ queryKey: ['notification-preferences'] })
          })} />)}
      </Card>
    </>}
    {tab === 'Appearance' && <Card title="Theme"><Choices options={['Light', 'Dark']} value={mode === 'dark' ? 'Dark' : 'Light'} onChange={next => void action.run(async () => {
      const theme = next === 'Dark' ? 'dark' : 'light'; setMode(theme); await api.userService.updatePreferences({ theme }); await cache.invalidateQueries({ queryKey: ['preferences'] })
    })} /></Card>}
    {tab === 'Data & Export' && <Reports />}
    {tab === 'Security' && <><Card title="Change email">
      <Field label="New email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      {requested && <Field label="Verification code" value={code} onChangeText={setCode} autoComplete="one-time-code" keyboardType="number-pad" maxLength={6} />}
      <Action label={requested ? 'Verify email' : 'Request verification code'} disabled={action.busy || !email.trim() || (requested && !/^\d{6}$/.test(code))} onPress={() => void action.run(async () => {
        if (!requested) { await api.userService.changeEmailRequest(email.trim()); setRequested(true); return }
        await api.userService.verifyChangeEmail(email.trim(), code); setUser(await api.userService.getProfile()); setRequested(false); setCode(''); setEmail('')
      })} />
    </Card><Security /></>}
  </Screen>
}

export function Subscription() {
  const { user } = useSession()
  const router = useRouter()
  const cache = useQueryClient()
  const details = useQuery({ queryKey: ['subscription'], queryFn: api.subscriptionService.getDetails })
  const action = useAction()
  const plan = details.data?.subscription
  const [selected, select] = useState('')
  const [notice, setNotice] = useState('')
  const comparison = PRICING_TIERS.find(tier => tier.name === selected)
  const [quote, setQuote] = useState<{ plan: string; diff: number; creditApplied: number }>()
  const isUnlimitedDuration = !plan || plan.plan === 'Free' || plan.plan === 'Free Tier' || plan.plan === 'Lifetime Founder'
  const canManageRenewal = Boolean(plan && !isUnlimitedDuration && plan.expiresAt && plan.status === 'active')
  const isFreeOrExpired = !plan || plan.plan === 'Free Tier' || plan.status === 'expired'
  const currentIdx = PRICING_TIERS.findIndex(t => t.name === plan?.plan)
  const targetIdx = comparison ? PRICING_TIERS.indexOf(comparison) : -1
  const isUpgrade = Boolean(plan && currentIdx >= 0 && targetIdx > currentIdx)

  return <Screen title="Subscription" subtitle="Your current plan, usage, and billing history.">
    <Action label="Organization plans" secondary onPress={() => router.push('/organization-billing')} />
    <Feedback error={details.error || action.error} loading={details.isPending || action.busy} />
    {!!notice && <Card><Copy>{notice}</Copy></Card>}
    {plan && <Card title={plan.plan}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Badge label={plan.status} tone={plan.status === 'active' ? 'success' : 'neutral'} />
        <Badge label={plan.billingCycle} tone="accent" />
      </View>
      {plan.nextRenewalAt && <Copy muted>Next renewal {plan.nextRenewalAt.slice(0, 10)}</Copy>}
      {plan.expiresAt && <Copy muted>Expires {plan.expiresAt.slice(0, 10)}</Copy>}
      {canManageRenewal && <Action label={plan.autoRenew ? 'Turn off auto-renew' : 'Turn on auto-renew'} secondary disabled={action.busy} onPress={() => void action.run(async () => {
        await api.subscriptionService.toggleAutoRenew(!plan.autoRenew); await cache.invalidateQueries({ queryKey: ['subscription'] })
      })} />}
      {canManageRenewal && <Action label="Cancel subscription" secondary disabled={action.busy} onPress={() => Alert.alert('Cancel subscription?', undefined, [{ text: 'Keep plan' }, { text: 'Cancel subscription', style: 'destructive', onPress: () => void action.run(async () => { await api.subscriptionService.cancel(); await cache.invalidateQueries({ queryKey: ['subscription'] }) }) }])} />}
      {isFreeOrExpired && user && <Action label="Activate Free Tier" secondary disabled={action.busy} onPress={() => void action.run(async () => {
        await api.subscriptionService.purchase({ planName: 'Free', billingCycle: 'lifetime', name: user.name, email: user.email, mobileNumber: user.mobileNumber || '0000000000', autoRenew: false })
        setNotice('Free Tier activated.'); await cache.invalidateQueries({ queryKey: ['subscription'] })
      })} />}
    </Card>}
    {details.data && <>
      <Card title="Usage">
        <Copy>AI requests {details.data.usage.aiRequests} / {details.data.usage.aiRequestLimit}</Copy>
        <ProgressBar value={details.data.usage.aiRequests} max={Math.max(1, details.data.usage.aiRequestLimit)} />
        <Copy>Active goals {details.data.usage.activeGoals}</Copy>
        <Copy>Deep work {details.data.usage.deepWorkHours} sessions</Copy>
      </Card>
      <Card title="Billing history">
        {!details.data.invoices.length && <Copy muted>No invoices yet.</Copy>}
        {details.data.invoices.map(invoice => <Card key={invoice.id} title={invoice.invoiceNumber}>
          <Copy>{invoice.planName} · {formatPaise(invoice.amountPaid)} · {invoice.status}</Copy>
          <Action label="Share invoice" secondary disabled={action.busy} onPress={() => void action.run(async () => {
            await shareBytes(await api.organizationBilling.invoiceBytes(invoice.id), `invoice-${invoice.id}.html`, 'text/html')
          })} />
        </Card>)}
      </Card>
    </>}
    <Card title="Compare & manage plans">
      <Choices options={PRICING_TIERS.map(tier => tier.name)} value={selected} onChange={select} />
      {comparison && <>
        <Copy>{comparison.desc}</Copy>
        <Copy muted>{formatPaise(comparison.price * 100)} · {comparison.cycle}</Copy>
        {comparison.features.map(feature => <Copy key={feature}>• {feature}</Copy>)}
        {isUpgrade && <Action label="Calculate upgrade credit" secondary disabled={action.busy} onPress={() => void action.run(async () => {
          const result = await api.subscriptionService.calculateUpgrade({ planName: comparison.name, billingCycle: comparison.cycle })
          setQuote({ plan: comparison.name, diff: result.diff, creditApplied: result.creditApplied })
        })} />}
        {quote?.plan === comparison.name && <Copy>Credit {formatPaise(quote.creditApplied * 100)} · Before tax {formatPaise(quote.diff * 100)}</Copy>}
        {comparison.price > 0 && STORE_PRODUCT_IDS[comparison.name] && <>
          <Action
            label={isUpgrade ? `Upgrade to ${comparison.name}` : `Subscribe to ${comparison.name}`}
            disabled={action.busy}
            onPress={() => void action.run(async () => {
              const res = await purchaseNativePlan(comparison.name)
              setNotice(res.status === 'pending' ? 'Purchase is pending store confirmation.' : `${comparison.name} verified and activated.`)
              await cache.invalidateQueries({ queryKey: ['subscription'] })
            })}
          />
          {(!isStoreBillingActivated || !supportsNativeStore) && <Copy muted>
            Store SKU: {STORE_PRODUCT_IDS[comparison.name].productId}. Native App Store / Google Play purchases activate once store products are approved and EXPO_PUBLIC_ENABLE_STORE_BILLING=true is enabled.
          </Copy>}
        </>}
      </>}
      <Action label="Restore Store Purchases" secondary disabled={action.busy} onPress={() => void action.run(async () => {
        await restoreNativePurchases()
        setNotice('Store purchases restored.')
        await cache.invalidateQueries({ queryKey: ['subscription'] })
      })} />
      {__DEV__ && process.env.EXPO_PUBLIC_ENABLE_WEB_BILLING === 'true' &&
        <Action label="Open website billing (development)" secondary onPress={() => void action.run(() => Linking.openURL(webUrl + 'subscription/'))} />}
    </Card>
  </Screen>
}

export function WorkspaceTools() {
  const router = useRouter()
  const cache = useQueryClient()
  const action = useAction()
  const [panel, setPanel] = useState('WhatsApp')
  const [message, setMessage] = useState('')
  const [reply, setReply] = useState('')
  const [linkCode, setLinkCode] = useState('')
  const [title, setTitle] = useState('')
  const [transcript, setTranscript] = useState('')
  const [minutes, setMinutes] = useState('25')
  const [useAi, setUseAi] = useState(false)
  const [calendarFrom, setCalendarFrom] = useState(() => new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10))
  const [calendarTo, setCalendarTo] = useState(() => new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10))
  const [calendarTarget, setCalendarTarget] = useState('activity')
  const [ouraToken, setOuraToken] = useState('')
  const [sleepDate, setSleepDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [sleepMins, setSleepMins] = useState('420')
  const [recoveryScore, setRecoveryScore] = useState('80')
  const [voicePreview, setVoicePreview] = useState('')
  const whatsApp = useQuery({ queryKey: ['workspace', 'whatsapp'], queryFn: api.v2Service.whatsAppStatus, enabled: panel === 'WhatsApp' })
  const meetings = useQuery({ queryKey: ['workspace', 'meetings'], queryFn: api.v2Service.meetings, enabled: panel === 'Meetings' })
  const calendar = useQuery({ queryKey: ['workspace', 'calendar'], queryFn: api.v2Service.calendar, enabled: panel === 'Calendar' })
  const benchmarks = useQuery({ queryKey: ['workspace', 'benchmark'], queryFn: api.v2Service.benchmarks, enabled: panel === 'Benchmark' })
  const wearables = useQuery({ queryKey: ['workspace', 'wearable'], queryFn: api.v2Service.wearables, enabled: panel === 'Wearables' })
  function update(work: () => Promise<unknown>) { void action.run(async () => { await work(); await cache.invalidateQueries({ queryKey: ['workspace'] }) }) }
  async function pickFile(maxBytes?: number) {
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true })
    if (result.canceled) return null
    if (maxBytes && result.assets[0].size && result.assets[0].size > maxBytes) {
      throw new Error(`File exceeds ${Math.round(maxBytes / 1024)} KB limit.`)
    }
    const file = new File(result.assets[0].uri)
    try { return await file.text() } finally { if (file.exists) file.delete() }
  }
  return <Screen title="Workspace Tools" subtitle="Integrations, dictation, teams, and benchmarks.">
    <Choices options={['WhatsApp', 'Voice', 'Meetings', 'Calendar', 'Teams', 'Benchmark', 'Wearables']} value={panel} onChange={setPanel} />
    <Feedback error={action.error} loading={action.busy} />
    {panel === 'WhatsApp' && <Card title="WhatsApp"><Feedback error={whatsApp.error} loading={whatsApp.isPending} />
      {whatsApp.data && <>
        <Copy muted>{whatsApp.data.phone || 'No number linked'} · {whatsApp.data.mode} mode</Copy>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Action label={whatsApp.data.phone ? 'Unlink phone' : 'Get link code'} secondary disabled={action.busy} onPress={() => update(async () => {
            if (whatsApp.data.phone) await api.v2Service.whatsAppUnlink(); else setLinkCode((await api.v2Service.whatsAppLink()).code)
          })} />
          <Action label="Refresh status" secondary disabled={whatsApp.isFetching} onPress={() => { void whatsApp.refetch() }} />
        </View>
        {linkCode && <>
          <Copy>Link code {linkCode}</Copy>
          {whatsApp.data.businessNumber && <Action label="Open in WhatsApp" secondary onPress={() => void Linking.openURL(`https://wa.me/${whatsApp.data.businessNumber!.replace(/\D/g, '')}?text=LINK+${encodeURIComponent(linkCode)}`)} />}
        </>}
        <Copy muted>Command simulator</Copy>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
          {(['MORNING', 'ACTIVITY', 'EVENING'] as const).map(cmd => <Action key={cmd} label={cmd} secondary onPress={() => setMessage(cmd)} />)}
        </View>
        <Field label="Command" value={message} onChangeText={setMessage} placeholder="MORNING, ACTIVITY, or EVENING" />
        <Action label="Run command" disabled={action.busy || !message.trim()} onPress={() => update(async () => setReply((await api.v2Service.whatsAppTest(message.trim())).reply))} />
        {reply && <Copy>{reply}</Copy>}
      </>}
    </Card>}
    {panel === 'Voice' && <Card title="Voice Dictation">
      <Copy muted>Dictate, paste, restore, or clear your saved workspace voice transcript.</Copy>
      <Field label="Transcript preview" value={voicePreview} onChangeText={setVoicePreview} multiline />
      <VoiceInput context="activity" onTranscript={setVoicePreview} />
    </Card>}
    {panel === 'Meetings' && <Card title="Meeting summaries"><Feedback error={meetings.error} loading={meetings.isPending} />
      <Field label="Meeting title" value={title} onChangeText={setTitle} />
      <Field label="Transcript" value={transcript} onChangeText={setTranscript} multiline />
      <Action label="Upload .txt transcript (<= 200 KB)" secondary disabled={action.busy} onPress={() => void action.run(async () => {
        const text = await pickFile(200 * 1024)
        if (text) setTranscript(text)
      })} />
      <Field label="Duration in minutes" value={minutes} onChangeText={setMinutes} keyboardType="number-pad" />
      <Action label={`AI enhancement · ${useAi ? 'On' : 'Off'}`} secondary onPress={() => setUseAi(!useAi)} />
      <Action label="Summarize" disabled={action.busy || !title.trim() || !transcript.trim()} onPress={() => update(() => api.v2Service.summarize({ title, transcript, minutes: Number(minutes), useAi }))} />
      {meetings.data?.map(item => <Card key={item.id} title={item.title}>
        <Copy>{item.summary}</Copy>
        {Array.isArray(item.actionItems) && item.actionItems.length > 0 && <><Copy muted>Action items</Copy>{item.actionItems.map((act, idx) => <Copy key={idx} muted>• {act}</Copy>)}</>}
        {!item.activityId && <Action label="Log as activity" secondary disabled={action.busy} onPress={() => update(() => api.v2Service.logMeeting(item.id))} />}
      </Card>)}
    </Card>}
    {panel === 'Calendar' && <Card title="Calendar"><Feedback error={calendar.error} loading={calendar.isPending} /><Action label="Sync calendar" disabled={action.busy} onPress={() => update(api.v2Service.syncCalendar)} />
      <Field label="Import from (YYYY-MM-DD)" value={calendarFrom} onChangeText={setCalendarFrom} />
      <Field label="Import through (YYYY-MM-DD)" value={calendarTo} onChangeText={setCalendarTo} />
      <Choices options={['activity', 'deep-work']} value={calendarTarget} onChange={setCalendarTarget} />
      <Action label="Import calendar file" secondary disabled={action.busy || !/^\d{4}-\d{2}-\d{2}$/.test(calendarFrom) || !/^\d{4}-\d{2}-\d{2}$/.test(calendarTo)} onPress={() => update(async () => {
        const source = await pickFile(); if (source) await api.v2Service.importCalendar({ calendar: source, from: calendarFrom, to: calendarTo, target: calendarTarget })
      })} />
      {calendar.data?.map(block => <Copy key={block.id}>{block.title} · {new Date(block.startsAt).toLocaleString()} · {block.target}{block.appliedAt ? ' · Applied' : ''}</Copy>)}
    </Card>}
    {panel === 'Wearables' && <Card title="Wearables"><Feedback error={wearables.error} loading={wearables.isPending} />
      <Action label="Import Apple Health sleep records" secondary disabled={action.busy} onPress={() => update(async () => {
        const source = await pickFile(); if (!source) return
        const entries = readAppleHealthSleep(source)
        if (!entries.length) throw new Error('No sleep records were found in that export.')
        await api.v2Service.syncWearable('apple-health', entries)
      })} />
      <Field label="Oura access token" value={ouraToken} onChangeText={setOuraToken} secureTextEntry autoCapitalize="none" />
      <Action label="Sync Oura" secondary disabled={action.busy || !ouraToken.trim()} onPress={() => update(async () => { await api.v2Service.syncOura(ouraToken.trim()); setOuraToken('') })} />
      <Copy muted>Manual sleep & recovery entry</Copy>
      <Field label="Date (YYYY-MM-DD)" value={sleepDate} onChangeText={setSleepDate} />
      <Field label="Sleep minutes" value={sleepMins} onChangeText={setSleepMins} keyboardType="number-pad" />
      <Field label="Recovery score (0–100)" value={recoveryScore} onChangeText={setRecoveryScore} keyboardType="number-pad" />
      <Action label="Save manual reading" secondary disabled={action.busy || !/^\d{4}-\d{2}-\d{2}$/.test(sleepDate)} onPress={() => update(() => api.v2Service.syncWearable('manual', [{
        date: sleepDate,
        sleepMinutes: Number(sleepMins || 0),
        recovery: Number(recoveryScore || 0),
      }]))} />
      {wearables.data?.readings.map(item => <Copy key={item.date}>
        {item.date} · {item.sleepMinutes ?? '—'} min sleep · Recovery {item.recovery ?? '—'} · Energy {item.energy ?? '—'} · {item.source}
      </Copy>)}
    </Card>}
    {panel === 'Teams' && <Card title="Teams"><Action label="Open team tools" onPress={() => router.push('/teams')} /><Action label="Coaching analytics" secondary onPress={() => router.push('/enterprise-analytics')} /></Card>}
    {panel === 'Benchmark' && <Card title="Benchmarks"><Feedback error={benchmarks.error} loading={benchmarks.isPending} />
      {benchmarks.data && <><Copy>CEO score {benchmarks.data.ceoScore ?? '—'} · Deep Work {benchmarks.data.deepWork ?? '—'} · Capability {benchmarks.data.capability ?? '—'}</Copy>
        <Action label={benchmarks.data.enabled ? 'Leave benchmark' : 'Join benchmark'} secondary disabled={action.busy} onPress={() => update(() => api.v2Service.setBenchmark(!benchmarks.data?.enabled))} />
      </>}
    </Card>}
  </Screen>
}
