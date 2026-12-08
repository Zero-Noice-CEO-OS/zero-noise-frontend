'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useAuth } from '@/context/AuthContext'
import { useGoals } from '@/hooks/useGoals'
import { v2Service, type VoiceContext } from '@/services/v2-service'
import { readAppleHealthSleep } from '@/services/apple-health-import'
import VoiceInput from '@/components/VoiceInput'

const control = 'zn-app-input w-full px-3 py-2.5 text-sm'
const primary = 'zn-app-btn-primary rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-55'
const secondary = 'rounded-xl border border-[#2563d9]/25 px-4 py-2.5 text-sm font-semibold disabled:opacity-55'
const muted = 'text-sm text-[#425b76] dark:text-[#b5c9e2]'
const row = 'rounded-xl border border-[#2563d9]/15 p-3 dark:border-white/15'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block space-y-1.5"><span className="text-sm font-semibold">{label}</span>{children}</label>
}

function useToolQuery<T>(key: string, read: () => Promise<T>, enabled = true) {
  const { user } = useAuth()
  return useQuery({ queryKey: ['workspace-tools', user?.id, key], queryFn: read, enabled: !!user && enabled, retry: false })
}

function useAction() {
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  async function run(action: () => Promise<string>) {
    setPending(true)
    setFeedback('')
    setError('')
    try {
      setFeedback(await action())
    } catch (failure) {
      const message = isAxiosError(failure) ? failure.response?.data?.message : undefined
      setError(Array.isArray(message) ? message.join(' ') : message || (failure instanceof Error && !isAxiosError(failure) ? failure.message : 'Unable to complete that request. Try again.'))
    } finally {
      setPending(false)
    }
  }
  const status = error ? <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>
    : feedback ? <p role="status" className={muted}>{feedback}</p> : null
  return { pending, run, status }
}

function QueryState({ pending, failed }: { pending: boolean; failed: boolean }) {
  if (pending) return <p className={muted} role="status">Loading…</p>
  if (failed) return <p className={muted} role="alert">Could not load saved data. Refresh to try again.</p>
  return null
}

function localDate(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function VoicePanel() {
  const [context, setContext] = useState<VoiceContext>('activity')
  const [text, setText] = useState('')
  return (
    <div className="space-y-4">
      <p className={muted}>Dictation fills editable text in your <Link className="underline" href="/activities">activity log</Link>, <Link className="underline" href="/reviews">reflection</Link>, or <Link className="underline" href="/coach">Coach prompt</Link>. Your browser provides speech recognition and may use an online speech service.</p>
      <Field label="Try dictation for">
        <select className={control} value={context} onChange={(event) => { setContext(event.target.value as VoiceContext); setText('') }}>
          <option value="activity">Activity description</option><option value="reflection">Evening reflection</option><option value="coach">Coach prompt</option>
        </select>
      </Field>
      <VoiceInput key={context} context={context} onTranscript={setText} />
      {text && <p className={row}>{text}</p>}
    </div>
  )
}

export function CalendarPanel() {
  const listed = useToolQuery('calendar', v2Service.calendar)
  const action = useAction()
  const [file, setFile] = useState<File | null>(null)
  const [target, setTarget] = useState('activity')
  const [from, setFrom] = useState(() => localDate(-30))
  const [to, setTo] = useState(() => localDate(60))
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!file) return
    await action.run(async () => {
      if (file.size > 400000) throw new Error('Choose an ICS export under 400 KB.')
      const result = await v2Service.importCalendar({ calendar: await file.text(), from, to, target })
      void listed.refetch()
      return [result.added + ' new blocks imported.', result.logged + ' elapsed blocks logged.'].join(' ')
    })
  }
  return (
    <div className="space-y-4">
      <p className={muted}>Import an .ics export from Google Calendar or another calendar. Future blocks stay scheduled here until they end.</p>
      <form className="space-y-4" onSubmit={submit}>
        <Field label="Calendar export"><input className={control} type="file" accept=".ics,text/calendar" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="From"><input className={control} type="date" value={from} onChange={(e) => setFrom(e.target.value)} required /></Field>
          <Field label="To"><input className={control} type="date" value={to} onChange={(e) => setTo(e.target.value)} required /></Field>
          <Field label="Log blocks as"><select className={control} value={target} onChange={(e) => setTarget(e.target.value)}><option value="activity">Activities</option><option value="deep-work">Deep work</option></select></Field>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={primary} disabled={action.pending || !file}>Import calendar</button>
          <button type="button" className={secondary} disabled={action.pending} onClick={() => void action.run(async () => {
            const result = await v2Service.syncCalendar()
            void listed.refetch()
            return result.logged + ' elapsed blocks logged.'
          })}>Sync elapsed blocks</button>
        </div>
      </form>
      {action.status}
      <QueryState pending={listed.isPending} failed={listed.isError} />
      {!!listed.data?.length && <ul className="space-y-2">{listed.data.map((block) => (
        <li key={block.id} className={row}>
          <p className="font-semibold">{block.title}</p>
          <p className={muted}>{new Date(block.startsAt).toLocaleString()} · {block.target === 'deep-work' ? 'Deep work' : 'Activity'} · {block.appliedAt ? 'Logged' : 'Scheduled'}</p>
        </li>
      ))}</ul>}
    </div>
  )
}

export function WhatsAppPanel() {
  const status = useToolQuery('whatsapp', v2Service.whatsAppStatus)
  const queryClient = useQueryClient()
  const action = useAction()
  const [code, setCode] = useState('')
  const commands = {
    MORNING: '7 Ship the demo',
    ACTIVITY: '30 Write API tests',
    EVENING: 'The demo went live',
  }
  const [command, setCommand] = useState<keyof typeof commands>('MORNING')
  const [details, setDetails] = useState(commands.MORNING)
  const [reply, setReply] = useState('')
  const businessNumber = status.data?.businessNumber?.replace(/\D/g, '')
  return (
    <div className="space-y-4">
      <QueryState pending={status.isPending} failed={status.isError} />
      {status.data?.mode === 'live' && <>
        <p className={muted}>{status.data.phone ? 'Linked to +' + status.data.phone : 'Link your number by sending a one-time code from WhatsApp.'}</p>
        <div className="flex flex-wrap gap-2">
          <button className={primary} disabled={action.pending} onClick={() => void action.run(async () => {
            setCode((await v2Service.whatsAppLink()).code)
            return 'Code expires in 10 minutes.'
          })}>Generate link code</button>
          {status.data.phone && <button className={secondary} disabled={action.pending} onClick={() => void action.run(async () => {
            await v2Service.whatsAppUnlink()
            setCode('')
            void status.refetch()
            return 'Number disconnected.'
          })}>Disconnect</button>}
          <button className={secondary} onClick={() => void status.refetch()}>Refresh link status</button>
        </div>
        {code && <div className={row}>
          <p>Send <strong>LINK {code}</strong> to the workspace bot.</p>
          {businessNumber && <a className="text-sm underline" href={'https://wa.me/' + businessNumber + '?text=' + encodeURIComponent('LINK ' + code)} target="_blank" rel="noreferrer">Open WhatsApp</a>}
        </div>}
      </>}
      {status.data && (
        <form className="space-y-3" onSubmit={(event) => {
          event.preventDefault()
          void action.run(async () => {
            setReply('')
            setReply((await v2Service.whatsAppTest(command + ' ' + details.trim())).reply)
            for (const key of ['activities', 'activitySummary', 'dailyLog', 'dailyLogsHistory', 'dashboardSummary', 'dashboardToday']) {
              void queryClient.invalidateQueries({ queryKey: [key] })
            }
            return ''
          })
        }}>
          <p className={muted}>The simulator writes to your workspace without sending WhatsApp messages.</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="WhatsApp command">
            {(Object.keys(commands) as (keyof typeof commands)[]).map((name) => (
              <button key={name} type="button" className={name === command ? primary : secondary}
                aria-pressed={name === command} disabled={action.pending} onClick={() => {
                  setCommand(name)
                  setDetails(commands[name])
                  setReply('')
                }}>{name}</button>
            ))}
          </div>
          <Field label={command + ' command details'}>
            <input value={details} onChange={(event) => setDetails(event.target.value)} className={control} required />
          </Field>
          <button className={primary} disabled={action.pending || !details.trim()}>Run {command}</button>
        </form>
      )}
      {reply && <p className={row + ' whitespace-pre-line'} role="status">{reply}</p>}
      {action.status}
    </div>
  )
}

export function TeamPanel() {
  const teams = useToolQuery('teams', v2Service.teams)
  const myGoals = useGoals({ status: 'Active' })
  const action = useAction()
  const [selected, setSelected] = useState('')
  const active = teams.data?.find(({ team }) => team.id === selected) ?? teams.data?.[0]
  const teamId = active?.team.id ?? ''
  const overview = useToolQuery('team-' + teamId, () => v2Service.team(teamId), !!teamId)
  const [name, setName] = useState('')
  const [token, setToken] = useState('')
  const [email, setEmail] = useState('')
  const [invite, setInvite] = useState<{ teamId: string; code: string } | null>(null)
  const [goal, setGoal] = useState('')
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <form className="space-y-2" onSubmit={(event) => {
          event.preventDefault()
          void action.run(async () => {
            const team = await v2Service.createTeam(name.trim())
            setName(''); setSelected(team.id); await teams.refetch()
            return 'Team created.'
          })
        }}>
          <Field label="New team name"><input className={control} value={name} onChange={(e) => setName(e.target.value)} maxLength={160} required /></Field>
          <button className={primary} disabled={action.pending}>Create team</button>
        </form>
        <form className="space-y-2" onSubmit={(event) => {
          event.preventDefault()
          void action.run(async () => {
            const joined = await v2Service.join(token.trim())
            setToken(''); setSelected(joined.teamId); await teams.refetch()
            return 'Team joined.'
          })
        }}>
          <Field label="Invitation code"><input className={control} value={token} onChange={(e) => setToken(e.target.value)} maxLength={32} required /></Field>
          <button className={secondary} disabled={action.pending}>Join team</button>
        </form>
      </div>
      <QueryState pending={teams.isPending || (!!teamId && overview.isPending)} failed={teams.isError || overview.isError} />
      {active && <>
        <Field label="Team"><select className={control} value={teamId} onChange={(e) => setSelected(e.target.value)}>
          {teams.data?.map(({ team, role }) => <option key={team.id} value={team.id}>{team.name} · {role}</option>)}
        </select></Field>
        {active.role === 'Owner' && <form className="space-y-2" onSubmit={(event) => {
          event.preventDefault()
          void action.run(async () => {
            const result = await v2Service.invite(teamId, email.trim())
            setInvite({ teamId, code: result.token })
            return 'Share this code with the invited account. It expires in seven days.'
          })
        }}>
          <Field label="Invite by account email"><input type="email" className={control} value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
          <button className={secondary} disabled={action.pending}>Create invitation code</button>
          {invite?.teamId === teamId && <input className={control} readOnly aria-label="Generated invitation code" value={invite.code} onFocus={(e) => e.target.select()} />}
        </form>}
        <form className="space-y-2" onSubmit={(event) => {
          event.preventDefault()
          void action.run(async () => {
            await v2Service.shareGoal(teamId, goal)
            setGoal(''); void overview.refetch()
            return 'Goal shared with the team.'
          })
        }}>
          <Field label="Your active goals"><select className={control} value={goal} onChange={(e) => setGoal(e.target.value)} required>
            <option value="">Select a goal to share</option>
            {myGoals.data?.data.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select></Field>
          <button className={secondary} disabled={action.pending || !goal}>Share goal</button>
        </form>
      </>}
      {overview.data && <div className="space-y-3">
        <h3 className="font-bold">Team execution</h3>
        <div className="flex flex-wrap gap-3 text-sm">
          {active?.role === 'Owner' && <Link className="underline" href={'/subscription?team=' + teamId + '#organization-plans'}>Team billing</Link>}
          <Link className="underline" href={'/enterprise-analytics?team=' + teamId}>Coaching analytics</Link>
        </div>
        <p className={muted}>{overview.data.members.length} members · {overview.data.goals.length} shared goals</p>
        <ul className="space-y-1">
          {overview.data.members.map(({ user, role, userId }) => <li key={userId} className="flex flex-wrap items-center justify-between gap-2">
            <span className={muted}>{user.name} ({role})</span>
            {active?.role === 'Owner' && role === 'Member' && <button
              type="button" className="text-xs font-semibold text-red-700 underline dark:text-red-300" disabled={action.pending}
              onClick={() => {
                if (window.confirm('Remove ' + user.name + ' from this team?')) void action.run(async () => {
                  await v2Service.removeTeamMember(teamId, userId)
                  void overview.refetch()
                  return 'Member removed.'
                })
              }}>Remove member</button>}
          </li>)}
        </ul>
        <ul className="space-y-2">{overview.data.goals.map((item) => (
          <li className={row} key={item.id}><strong>{item.title}</strong><p className={muted}>
            {Math.round(item.progress)}% · {item.status} · {item._count.activities} activities · {item._count.deepWorkSessions} deep work sessions
          </p></li>
        ))}</ul>
      </div>}
      {action.status}
    </div>
  )
}

export function BenchmarkPanel() {
  const benchmark = useToolQuery('benchmarks', v2Service.benchmarks)
  const action = useAction()
  const data = benchmark.data
  return (
    <div className="space-y-4">
      <p className={muted}>Compare your last 30 days of CEO Score and deep work, plus your current Capability Score. Results use opted-in peers and appear once at least five peers have data for a metric.</p>
      <QueryState pending={benchmark.isPending} failed={benchmark.isError} />
      {data && <button className={data.enabled ? secondary : primary} disabled={action.pending} onClick={() => void action.run(async () => {
        await v2Service.setBenchmark(!data.enabled)
        await benchmark.refetch()
        return data.enabled ? 'You have opted out.' : 'You have opted in.'
      })}>{data.enabled ? 'Opt out' : 'Opt in to benchmarking'}</button>}
      {data?.enabled && <dl className="grid gap-2 sm:grid-cols-3">
        {([['CEO Score', data.ceoScore], ['Deep Work', data.deepWork], ['Capability Score', data.capability]] as const).map(([name, value]) => (
          <div key={name} className={row}><dt className="font-semibold">{name}</dt><dd className={muted}>{value === null ? 'Insufficient data' : value + 'th percentile'}</dd></div>
        ))}
      </dl>}
      {action.status}
    </div>
  )
}

export function WearablePanel() {
  const data = useToolQuery('wearables', v2Service.wearables)
  const action = useAction()
  const [file, setFile] = useState<File | null>(null)
  const [date, setDate] = useState(() => localDate())
  const [sleep, setSleep] = useState('')
  const [recovery, setRecovery] = useState('')
  const [ouraToken, setOuraToken] = useState('')
  return (
    <div className="space-y-5">
      <p className={muted}>Import sleep from Apple Health’s export.xml or enter sleep and recovery manually. Today’s reading pre-fills the next Morning Check-in.</p>
      <details className={row}>
        <summary className="cursor-pointer text-sm font-semibold">Sync from Oura</summary>
        <form className="mt-3 space-y-2" onSubmit={(event) => {
          event.preventDefault()
          void action.run(async () => {
            const result = await v2Service.syncOura(ouraToken.trim())
            setOuraToken('')
            void data.refetch()
            return result.synced + ' Oura days synced.'
          })
        }}>
          <p className={muted}>Use an Oura OAuth access token with daily permission. The token is used only for this sync.</p>
          <Field label="Oura access token"><input type="password" autoComplete="off" className={control} value={ouraToken} onChange={(e) => setOuraToken(e.target.value)} required /></Field>
          <button className={secondary} disabled={action.pending || !ouraToken.trim()}>Sync last seven days</button>
        </form>
      </details>
      <form className="space-y-2" onSubmit={(event) => {
        event.preventDefault()
        if (!file) return
        void action.run(async () => {
          if (file.size > 80000000) throw new Error('Choose an Apple Health export.xml under 80 MB.')
          const entries = readAppleHealthSleep(await file.text()).filter((entry) => entry.date <= localDate())
          if (!entries.length) throw new Error('No completed sleep records were found.')
          const result = await v2Service.syncWearable('apple-health', entries)
          void data.refetch()
          return result.synced + ' sleep readings synced.'
        })
      }}>
        <Field label="Apple Health export.xml"><input className={control} type="file" accept=".xml,text/xml" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></Field>
        <button className={primary} disabled={action.pending || !file}>Import sleep</button>
      </form>
      <form className="space-y-2" onSubmit={(event) => {
        event.preventDefault()
        void action.run(async () => {
          await v2Service.syncWearable('manual', [{ date, sleepMinutes: sleep ? Number(sleep) : undefined, recovery: recovery ? Number(recovery) : undefined }])
          void data.refetch()
          return 'Daily energy synced.'
        })
      }}>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Date"><input className={control} type="date" value={date} max={localDate()} onChange={(e) => setDate(e.target.value)} required /></Field>
          <Field label="Sleep (minutes)"><input className={control} type="number" min={1} max={1440} value={sleep} onChange={(e) => setSleep(e.target.value)} /></Field>
          <Field label="Recovery (0–100)"><input className={control} type="number" min={0} max={100} value={recovery} onChange={(e) => setRecovery(e.target.value)} /></Field>
        </div>
        <button className={secondary} disabled={action.pending || (!sleep && !recovery)}>Sync manual reading</button>
      </form>
      {action.status}
      <QueryState pending={data.isPending} failed={data.isError} />
      {!!data.data?.readings.length && <ul className="space-y-2">{data.data.readings.map((reading) => (
        <li key={reading.date} className={row}>{reading.date.slice(0, 10)} · <strong>Energy {reading.energy}/10</strong>
          {reading.sleepMinutes !== null && ' · ' + reading.sleepMinutes + ' min sleep'}
          {reading.recovery !== null && ' · Recovery ' + reading.recovery + '/100'}
        </li>
      ))}</ul>}
    </div>
  )
}

export function MeetingPanel() {
  const history = useToolQuery('meetings', v2Service.meetings)
  const action = useAction()
  const client = useQueryClient()
  const [title, setTitle] = useState('')
  const [transcript, setTranscript] = useState('')
  const [minutes, setMinutes] = useState(30)
  const [useAi, setUseAi] = useState(false)
  return (
    <div className="space-y-5">
      <form className="space-y-3" onSubmit={(event) => {
        event.preventDefault()
        void action.run(async () => {
          const meeting = await v2Service.summarize({ title, transcript, minutes, useAi })
          setTranscript(''); setTitle('')
          void history.refetch()
          return meeting.source === 'ai' ? 'AI summary saved.' : 'Local summary saved.'
        })
      }}>
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
          <Field label="Meeting title"><input className={control} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} required /></Field>
          <Field label="Duration (minutes)"><input type="number" min={1} max={1440} className={control} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} required /></Field>
        </div>
        <Field label="Upload plain-text transcript"><input type="file" accept=".txt,text/plain" className={control}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void action.run(async () => {
              if (file.size > 200000) throw new Error('Choose a plain-text transcript under 200 KB.')
              const text = await file.text()
              if (text.length > 50000) throw new Error('Choose a transcript under 50,000 characters.')
              setTranscript(text)
              return 'Transcript loaded.'
            })
          }}
        /></Field>
        <Field label="Meeting transcript"><textarea className={control} rows={6} maxLength={50000} value={transcript} onChange={(e) => setTranscript(e.target.value)} required /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={useAi} onChange={(e) => setUseAi(e.target.checked)} /> Allow sending this transcript to Gemini for summarization</label>
        <button className={primary} disabled={action.pending}>Summarize meeting</button>
      </form>
      {action.status}
      <QueryState pending={history.isPending} failed={history.isError} />
      {!!history.data?.length && <ul className="space-y-3">{history.data.map((meeting) => (
        <li className={row + ' space-y-2'} key={meeting.id}>
          <h3 className="font-bold">{meeting.title}</h3>
          <p className={muted + ' whitespace-pre-line'}>{meeting.summary}</p>
          {!!meeting.actionItems.length && <div><h4 className="text-sm font-semibold">Action items</h4>
            <ul className={muted + ' list-disc pl-5'}>{meeting.actionItems.map((item, index) => <li key={index}>{item}</li>)}</ul>
          </div>}
          {meeting.activityId ? <Link href="/activities" className="text-sm underline">View logged activities</Link>
            : <button className={secondary} disabled={action.pending} onClick={() => void action.run(async () => {
              await v2Service.logMeeting(meeting.id)
              void history.refetch()
              void client.invalidateQueries({ queryKey: ['activities'] })
              return 'Meeting logged as an activity.'
            })}>Log as activity</button>}
        </li>
      ))}</ul>}
    </div>
  )
}
