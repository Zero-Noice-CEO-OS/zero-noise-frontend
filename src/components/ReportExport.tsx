'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import { apiClient } from '@/services/api-client'

const FORMATS = ['pdf', 'csv', 'json'] as const
type ExportFormat = (typeof FORMATS)[number]

const REPORT_TYPES = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'executive', label: 'Executive' },
] as const

export function ReportExportButtons({ path, filename }: { path: string; filename: string }) {
  const [pending, setPending] = useState<ExportFormat | null>(null)
  const [error, setError] = useState('')

  async function download(format: ExportFormat) {
    setPending(format)
    setError('')
    try {
      const { data } = await apiClient.get<Blob>(path, { params: { format }, responseType: 'blob' })
      const url = URL.createObjectURL(data)
      const link = document.createElement('a')
      link.href = url
      link.download = `${filename}.${format}`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      setError('The report could not be downloaded. Try again.')
    } finally {
      setPending(null)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {FORMATS.map((format) => (
          <button
            key={format}
            type="button"
            onClick={() => void download(format)}
            disabled={pending !== null}
            className="flex items-center gap-1.5 bg-white/80 dark:bg-[#090D20]/70 border border-[#6C3BFF]/20 dark:border-white/15 text-[#111735] dark:text-white px-3.5 py-2 rounded-xl text-xs font-semibold hover:border-[#6C3BFF]/40 transition-all disabled:opacity-50"
          >
            <Download size={13} aria-hidden="true" />
            {pending === format ? `Downloading ${format.toUpperCase()}…` : `Export ${format.toUpperCase()}`}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-red-700 dark:text-red-300">{error}</p>}
    </div>
  )
}

export default function ReportExport() {
  const [type, setType] = useState<(typeof REPORT_TYPES)[number]['id']>('daily')

  return (
    <section className="zn-app-card p-5 sm:p-7 space-y-4">
      <h2 className="zn-app-heading text-base font-bold text-[#111735] dark:text-white">Data &amp; Reports Export</h2>
      <p className="text-sm text-[#47516D] dark:text-[#B9C4DE]">
        Export today’s performance, the last 7 or 30 days, or an Executive summary.
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1.5 text-xs font-semibold text-[#47516D] dark:text-[#B9C4DE]">
          Report
          <select
            value={type}
            onChange={(event) => setType(event.target.value as typeof type)}
            className="zn-app-input px-3 py-2 text-sm min-w-36"
          >
            {REPORT_TYPES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <ReportExportButtons
          key={type}
          path={`/analytics/reports/${type}/export`}
          filename={`zero-noise-${type}-report`}
        />
      </div>
    </section>
  )
}
