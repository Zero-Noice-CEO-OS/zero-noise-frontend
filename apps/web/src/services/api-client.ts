import { createApiTransport } from '@zero-noise/api'
import { unwrap } from '@zero-noise/api/transport'
import { publicApiUrl, webBasePath } from '@zero-noise/config'

const local = typeof window === 'undefined' || ['localhost', '127.0.0.1'].includes(window.location.hostname)
const baseURL = local ? process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1' : publicApiUrl
let onAuthFailure: (() => void) | undefined

const transport = createApiTransport({
  baseURL,
  credentials: true,
  canRefresh: () => typeof window === 'undefined' || localStorage.getItem('session_active') === 'true',
  async renew(client) {
    const { data } = await client.post('/auth/refresh', {})
    return unwrap<{ accessToken: string }>(data)?.accessToken
  },
  onToken(token) {
    if (typeof window === 'undefined') return
    if (token) localStorage.setItem('has_token', 'true')
    else localStorage.removeItem('has_token')
  },
  onUnauthorized() {
    onAuthFailure?.()
    if (typeof window === 'undefined') return
    const pathname = window.location.pathname
    const base = pathname.startsWith(webBasePath) ? webBasePath : ''
    const protectedRedirect = ['/login', '/signup', '/forgot-password'].some(route => pathname.startsWith(base + route))
    if (!protectedRedirect) window.location.href = base + '/login'
  },
})

export const apiClient = transport.client
export const publicApiClient = transport.publicClient
export const setAccessToken = transport.setAccessToken
export const getAccessToken = transport.getAccessToken
export const executeRefreshToken = transport.refresh
export const registerAuthFailureCallback = (callback: () => void) => { onAuthFailure = callback }
