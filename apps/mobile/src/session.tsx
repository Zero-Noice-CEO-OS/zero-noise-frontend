import { createApiTransport, createAuthService, createServices } from '@zero-noise/api'
import { apiStatus, unwrap } from '@zero-noise/api/transport'
import { publicApiUrl } from '@zero-noise/config'
import type { User } from '@zero-noise/core'
import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import * as SecureStore from 'expo-secure-store'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { AppState } from 'react-native'
import { unregisterPush } from './push-registration'

const sessionKey = 'zero-noise.native.session'
const queries = new QueryClient({ defaultOptions: { queries: { staleTime: 15_000, retry: false } } })
type Tokens = { accessToken: string; refreshToken: string }
let refreshToken: string | null = null
let sessionVersion = 0
let clearUser: (() => void) | undefined
// Serialize writes so a late refresh cannot restore a session after logout.
let storageQueue: Promise<void> = Promise.resolve()
const hasExpired = (error: unknown) => [400, 401, 403].some(status => status === apiStatus(error)) || (error instanceof Error && error.message === 'NO_REFRESH_TOKEN')
function saveToken(token: string | null) {
  refreshToken = token
  const operation = storageQueue.catch(() => {}).then(() => token
    ? SecureStore.setItemAsync(sessionKey, token)
    : SecureStore.deleteItemAsync(sessionKey))
  storageQueue = operation
  return operation
}

const transport = createApiTransport({
  baseURL: process.env.EXPO_PUBLIC_API_URL || publicApiUrl,
  canRefresh: () => Boolean(refreshToken),
  shouldEndSession: hasExpired,
  async renew(client) {
    const version = sessionVersion
    const { data } = await client.post('/auth/native/refresh', { refreshToken }, { timeout: 10000 })
    const tokens = unwrap<Tokens>(data)
    if (version !== sessionVersion) {
      if (tokens?.refreshToken) await client.post('/auth/logout', { refreshToken: tokens.refreshToken }).catch(() => {})
      throw new Error('Session closed')
    }
    if (!tokens?.refreshToken || !tokens.accessToken) throw new Error('Could not restore your session.')
    await saveToken(tokens.refreshToken)
    return tokens.accessToken
  },
  onUnauthorized() {
    clearUser?.()
    void saveToken(null).catch(() => {})
  },
})

export const api = createServices(transport.client, transport.publicClient)
export const auth = createAuthService(transport.client, transport.refresh)
export const authenticatedClient = transport.client
type Session = {
  user: User | null
  loading: boolean
  setUser: (user: User) => void
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}
const SessionContext = createContext<Session | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    const foreground = AppState.addEventListener('change', state => focusManager.setFocused(state === 'active'))
    clearUser = () => { queries.clear(); setUser(null) }
    async function restore() {
      try {
        refreshToken = await SecureStore.getItemAsync(sessionKey)
        if (!refreshToken) return
        await transport.refresh()
        const profile = await api.userService.getProfile()
        if (mounted) setUser(profile)
      } catch (error) {
        transport.setAccessToken(null)
        if (hasExpired(error)) await saveToken(null).catch(() => {})
      } finally {
        if (mounted) setLoading(false)
      }
    }
    void restore()
    return () => { mounted = false; clearUser = undefined; foreground.remove() }
  }, [])

  async function login(email: string, password: string) {
    const version = ++sessionVersion
    const { data } = await transport.publicClient.post('/auth/native/login', { email: email.trim(), password })
    const result = unwrap<Tokens & { user: User }>(data)
    if (version !== sessionVersion) return
    if (!result?.refreshToken || !result.accessToken || !result.user) throw new Error('Could not sign in.')
    await saveToken(result.refreshToken)
    if (version !== sessionVersion) return
    queries.clear()
    transport.setAccessToken(result.accessToken)
    setUser(result.user)
  }

  async function logout() {
    if (user) await unregisterPush(user.id, api.notificationService.unregisterNativeDevice).catch(() => {})
    sessionVersion++
    const token = refreshToken
    transport.setAccessToken(null)
    queries.clear()
    setUser(null)
    await saveToken(null)
    if (token) await transport.publicClient.post('/auth/logout', { refreshToken: token }).catch(() => {})
  }

  return <QueryClientProvider client={queries}><SessionContext.Provider value={{ user, loading, setUser, login, logout }}>{children}</SessionContext.Provider></QueryClientProvider>
}

export function useSession() {
  const session = useContext(SessionContext)
  if (!session) throw new Error('SessionProvider is missing')
  return session
}
