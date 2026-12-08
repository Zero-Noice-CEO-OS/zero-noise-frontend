import type { AxiosInstance } from 'axios'

export type VoiceContext = 'activity' | 'reflection' | 'coach'
export type CalendarBlock = { id: string; title: string; startsAt: string; endsAt: string; target: string; appliedAt: string | null }
export type WhatsAppStatus = { phone: string | null; mode: 'live' | 'test'; businessNumber: string | null }
export type Membership = { role: 'Owner' | 'Member'; team: { id: string; name: string } }
export type TeamOverview = {
  id: string; name: string
  members: Array<{ userId: string; role: string; user: { name: string } }>
  goals: Array<{ id: string; title: string; metric: string; progress: number; status: string; deadline: string; _count: { activities: number; deepWorkSessions: number } }>
}
export type Benchmarks = { enabled: boolean; ceoScore: number | null; deepWork: number | null; capability: number | null }
export type WearableInput = { date: string; sleepMinutes?: number; recovery?: number }
export type WearableReading = { date: string; sleepMinutes: number | null; recovery: number | null; energy: number; source: string }
export type Wearables = { today: WearableReading | null; readings: WearableReading[] }
export type Meeting = { id: string; title: string; summary: string; actionItems: string[]; activityId: string | null; source: 'ai' | 'local' }

export function createV2Service(apiClient: AxiosInstance) {
  async function get<T>(path: string) {
    return (await apiClient.get<T>('/v2/' + path)).data
  }

  async function post<T>(path: string, data?: object) {
    return (await apiClient.post<T>('/v2/' + path, data)).data
  }

  async function put<T>(path: string, data: object) {
    return (await apiClient.put<T>('/v2/' + path, data)).data
  }

  return {
    getVoice: (context: VoiceContext) => get<{ text: string } | null>('voice/' + context),
    saveVoice: (context: VoiceContext, text: string) => put<{ text: string }>('voice/' + context, { text }),
    clearVoice: (context: VoiceContext) => apiClient.delete('/v2/voice/' + context),
    calendar: () => get<CalendarBlock[]>('calendar'),
    importCalendar: (data: { calendar: string; from: string; to: string; target: string }) =>
      post<{ found: number; added: number; logged: number }>('calendar/import', data),
    syncCalendar: () => post<{ logged: number }>('calendar/sync'),
    whatsAppStatus: () => get<WhatsAppStatus>('whatsapp'),
    whatsAppLink: () => post<{ code: string }>('whatsapp/link'),
    whatsAppUnlink: () => apiClient.delete('/v2/whatsapp/link'),
    whatsAppTest: (text: string) => post<{ reply: string }>('whatsapp/test', { text }),
    teams: () => get<Membership[]>('teams'),
    createTeam: (name: string) => post<{ id: string; name: string }>('teams', { name }),
    team: (id: string) => get<TeamOverview>('teams/' + id),
    invite: (id: string, email: string) => post<{ token: string; expiresAt: string }>('teams/' + id + '/invites', { email }),
    join: (token: string) => post<{ teamId: string }>('teams/join', { token }),
    shareGoal: (id: string, goalId: string) => post('teams/' + id + '/goals', { goalId }),
    removeTeamMember: (id: string, memberId: string) => apiClient.delete('/v2/teams/' + id + '/members/' + memberId),
    benchmarks: () => get<Benchmarks>('benchmark'),
    setBenchmark: (enabled: boolean) => put<{ enabled: boolean }>('benchmark', { enabled }),
    wearables: () => get<Wearables>('wearable'),
    syncWearable: (source: 'apple-health' | 'manual', entries: WearableInput[]) =>
      post<{ synced: number }>('wearable/sync', { source, entries }),
    syncOura: (token: string) => post<{ synced: number }>('wearable/oura', { token }),
    meetings: () => get<Meeting[]>('meetings'),
    summarize: (data: { title: string; transcript: string; minutes: number; useAi: boolean }) => post<Meeting>('meetings', data),
    logMeeting: (id: string) => post<{ activityId: string }>('meetings/' + id + '/activity'),
  }
}
