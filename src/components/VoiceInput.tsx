'use client'

import { useEffect, useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'
import { v2Service, type VoiceContext } from '@/services/v2-service'

type SpeechResult = { results: ArrayLike<ArrayLike<{ transcript: string }>> }
type Recognition = {
  lang: string
  onresult: ((event: SpeechResult) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition
  webkitSpeechRecognition?: new () => Recognition
}

export default function VoiceInput({
  context, onTranscript,
}: { context: VoiceContext; onTranscript: (text: string) => void }) {
  const recognition = useRef<Recognition | null>(null)
  const [listening, setListening] = useState(false)
  const [manual, setManual] = useState(false)
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState('')
  const button = 'inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-[#2563d9]/20 px-2.5 text-xs font-semibold text-[#2563d9] dark:text-[#36d7ff]'

  useEffect(() => () => {
    const current = recognition.current
    if (!current) return
    current.onend = current.onerror = current.onresult = null
    current.abort()
  }, [])

  async function useText(text: string) {
    const trimmed = text.trim().slice(0, 4000)
    if (!trimmed) return
    onTranscript(trimmed)
    setDraft('')
    setManual(false)
    try {
      await v2Service.saveVoice(context, trimmed)
      setStatus('Transcript inserted and saved.')
    } catch {
      setStatus('Transcript inserted. Draft could not be saved.')
    }
  }

  function toggleMicrophone() {
    if (recognition.current) {
      recognition.current.stop()
      return
    }
    const browser = window as SpeechWindow
    const Speech = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
    if (!Speech) {
      setManual(true)
      setStatus('Microphone dictation is unavailable here. Paste a transcript instead.')
      return
    }
    const current = new Speech()
    current.lang = navigator.language
    current.onresult = (event) => {
      const text = Array.from(event.results).map((result) => result[0]?.transcript ?? '').join(' ')
      void useText(text)
    }
    current.onerror = () => {
      setManual(true)
      setStatus('Speech recognition did not finish. You can paste a transcript.')
    }
    current.onend = () => {
      recognition.current = null
      setListening(false)
      setStatus((previous) => previous === 'Listening…' ? 'Dictation ended.' : previous)
    }
    try {
      current.start()
      recognition.current = current
      setStatus('Listening…')
      setListening(true)
    } catch {
      setManual(true)
      setStatus('Microphone did not start. You can paste a transcript.')
    }
  }

  async function restore() {
    try {
      const saved = await v2Service.getVoice(context)
      if (saved) {
        onTranscript(saved.text)
        setStatus('Saved transcript inserted.')
      } else {
        setStatus('There is no saved transcript for this form.')
      }
    } catch {
      setStatus('Could not retrieve the saved transcript.')
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={toggleMicrophone} className={button} aria-pressed={listening}>
          {listening ? <Square size={13} /> : <Mic size={14} />} {listening ? 'Stop dictation' : 'Dictate'}
        </button>
        <button type="button" className={button} onClick={() => setManual(!manual)}>Transcript options</button>
      </div>
      {manual && (
        <div className="space-y-2">
          <textarea className="zn-app-input w-full px-3 py-2 text-sm" maxLength={4000} rows={2}
            aria-label="Transcript text" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={button} disabled={!draft.trim()} onClick={() => void useText(draft)}>Insert transcript</button>
            <button type="button" className={button} onClick={() => void restore()}>Restore last transcript</button>
            <button type="button" className={button} onClick={() => {
              void v2Service.clearVoice(context).then(
                () => setStatus('Saved transcript cleared.'),
                () => setStatus('Could not clear the saved transcript.'),
              )
            }}>Clear saved transcript</button>
          </div>
        </div>
      )}
      {status && <p role="status" className="text-xs text-[#425b76] dark:text-[#b5c9e2]">{status}</p>}
    </div>
  )
}
