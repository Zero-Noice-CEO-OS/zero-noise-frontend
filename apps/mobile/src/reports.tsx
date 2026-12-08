import { useState } from 'react'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { reportFormats, reportPath, reportTypes, requestReport, type ReportFormat, type ReportType } from '@zero-noise/api/reports'
import { authenticatedClient } from './session'
import { Action, Card, Choices, Feedback, useAction } from './ui'

const mimeTypes = { pdf: 'application/pdf', csv: 'text/csv', json: 'application/json' } as const

export async function shareBytes(bytes: ArrayBuffer, filename: string, mimeType: string) {
  if (!(await Sharing.isAvailableAsync())) throw new Error('File sharing is unavailable on this device.')
  const file = new File(Paths.cache, filename)
  file.create({ overwrite: true })
  try {
    file.write(new Uint8Array(bytes))
    await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: filename })
  } finally {
    if (file.exists) file.delete()
  }
}

export default function Reports({ path, filename }: { path?: string; filename?: string } = {}) {
  const [type, setType] = useState<ReportType>('daily')
  const action = useAction()
  async function share(format: ReportFormat) {
    const bytes = await requestReport<ArrayBuffer>(authenticatedClient, path ?? reportPath(type), format, 'arraybuffer')
    await shareBytes(bytes, `${filename ?? `zero-noise-${type}`}.${format}`, mimeTypes[format])
  }
  return <Card title="Data & reports export">
    {!path && <Choices options={reportTypes} value={type} onChange={value => setType(value as ReportType)} />}
    <Feedback error={action.error} loading={action.busy} />
    {reportFormats.map(format => <Action key={format} label={`Export ${format.toUpperCase()}`} secondary disabled={action.busy} onPress={() => void action.run(() => share(format))} />)}
  </Card>
}
