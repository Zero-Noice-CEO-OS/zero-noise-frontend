import type { AxiosInstance } from 'axios'

export const reportFormats = ['pdf', 'csv', 'json'] as const
export const reportTypes = ['daily', 'weekly', 'monthly', 'executive'] as const
export type ReportFormat = (typeof reportFormats)[number]
export type ReportType = (typeof reportTypes)[number]
export const reportPath = (type: ReportType) => `/analytics/reports/${type}/export`

export async function requestReport<T>(client: AxiosInstance, path: string, format: ReportFormat, responseType: 'blob' | 'arraybuffer') {
  return (await client.get<T>(path, { params: { format }, responseType })).data
}
