import axios, { type InternalAxiosRequestConfig } from 'axios'
import { singleFlight } from '@zero-noise/auth'

type Options = {
  baseURL: string
  credentials?: boolean
  canRefresh: () => boolean
  renew: (client: ReturnType<typeof axios.create>) => Promise<string>
  onToken?: (token: string | null) => void
  onUnauthorized: () => void
  shouldEndSession?: (error: unknown) => boolean
}

export function apiStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

export function unwrap<T>(data: T | { success: boolean; data: T }): T {
  return data && typeof data === 'object' && 'success' in data && 'data' in data ? data.data : data as T
}

export function createApiTransport(options: Options) {
  const setup = { baseURL: options.baseURL, headers: { 'Content-Type': 'application/json' } }
  const publicClient = axios.create(setup)
  const sessionClient = axios.create({ ...setup, withCredentials: options.credentials })
  const client = axios.create({ ...setup, withCredentials: options.credentials })
  let accessToken: string | null = null
  let generation = 0

  function setAccessToken(token: string | null) {
    generation++
    accessToken = token
    options.onToken?.(token)
  }

  const refresh = singleFlight(async () => {
    if (!options.canRefresh()) throw new Error('NO_REFRESH_TOKEN')
    const started = generation
    const token = await options.renew(sessionClient)
    if (!token || started !== generation) throw new Error('Session changed during refresh')
    setAccessToken(token)
    return { accessToken: token }
  })

  client.interceptors.request.use(config => {
    if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`)
    return config
  })

  client.interceptors.response.use(response => {
    response.data = unwrap(response.data)
    return response
  }, async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error
    const request = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
    if (!request || request._retry) throw error
    const started = generation
    request._retry = true
    try {
      const refreshed = await refresh()
      request.headers.set('Authorization', `Bearer ${refreshed.accessToken}`)
      return client(request)
    } catch (refreshError) {
      if (started === generation && (options.shouldEndSession?.(refreshError) ?? true)) {
        setAccessToken(null)
        options.onUnauthorized()
      }
      throw refreshError
    }
  })

  return { client, publicClient, sessionClient, setAccessToken, getAccessToken: () => accessToken, refresh }
}
