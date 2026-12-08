import type { AxiosInstance } from 'axios'
import { unwrap } from './transport'

export type FeatureRequest = { id: string; title: string; description?: string; votes: number; status: string }
export type Health = { status: string; timestamp: string; uptime: number }
export type ContactForm = { name: string; email: string; subject: string; message: string }
export type BugReport = { category: string; priority: string; description: string; expected: string; actual: string }
export type BlogArticle = {
  id: string;
  slug: string;
  title: string;
  description: string;
  content?: string;
  image?: string | null;
  publishedAt: string;
  source?: string | { name?: string };
  category?: string;
  url?: string;
}

export function createPublicResources(client: AxiosInstance) {
  return {
    async contact(input: ContactForm) { return unwrap<{ success: boolean }>((await client.post('/auth/contact', input)).data) },
    async reportBug(input: BugReport) { await client.post('/auth/bug-report', input) },
    async health(signal?: AbortSignal) {
      const { data } = await client.get<Health | { data: Health }>('/health', { signal, timeout: 8000 })
      const health = data && 'data' in data ? data.data : data
      if (health?.status !== 'ok' || !Number.isFinite(health.uptime) || !Number.isFinite(Date.parse(health.timestamp))) {
        throw new Error('Health status is unavailable')
      }
      return health
    },
    async featureRequests() { return unwrap<FeatureRequest[]>((await client.get('/auth/features-requests')).data) },
    async suggestFeature(input: { title: string; description: string }) { return unwrap<FeatureRequest>((await client.post('/auth/features-requests', input)).data) },
    async voteForFeature(id: string) { await client.post(`/auth/features-requests/${id}/vote`) },
    async blog(params?: { category?: string; q?: string }) {
      return unwrap<BlogArticle[]>((await client.get('/blog', { params })).data)
    },
    async blogArticle(slug: string) {
      return unwrap<BlogArticle>((await client.get(`/blog/${encodeURIComponent(slug)}`)).data)
    },
  }
}
