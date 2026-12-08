import { useCallback, useRef, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import Constants, { ExecutionEnvironment } from 'expo-constants'
import { Platform } from 'react-native'
import type { VoiceContext } from '@zero-noise/api'
import { api } from './session'
import { Action, Card, Copy, Feedback, Field, useAction } from './ui'

const native = Platform.OS !== 'web' && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient
type Speech = typeof import('expo-speech-recognition').ExpoSpeechRecognitionModule

export function VoiceInput({ context, onTranscript }: { context: VoiceContext; onTranscript: (value: string) => void }) {
  const [open, setOpen] = useState(false)
  const [listening, setListening] = useState(false)
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState('')
  const form = useAction()
  const speech = useRef<Speech | null>(null)
  const subscriptions = useRef<Array<{ remove: () => void }>>([])
  const active = useRef(false)
  const insert = useRef(onTranscript)
  insert.current = onTranscript

  const disconnect = useCallback((abort: boolean) => {
    subscriptions.current.forEach(item => item.remove())
    subscriptions.current = []
    const current = speech.current
    speech.current = null
    if (abort) current?.abort()
  }, [])

  useFocusEffect(useCallback(() => {
    active.current = true
    setListening(false)
    return () => { active.current = false; disconnect(true) }
  }, [disconnect]))

  async function saveTranscript(text: string) {
    const value = text.trim().slice(0, 4000)
    if (!value) return
    insert.current(value)
    setDraft('')
    try {
      await api.v2Service.saveVoice(context, value)
      if (active.current) setStatus('Transcript inserted and saved.')
    } catch {
      if (active.current) setStatus('Transcript inserted. The draft could not be saved.')
    }
  }

  async function dictate() {
    if (speech.current) { speech.current.stop(); return }
    if (!native) { setOpen(true); setStatus('Paste a transcript or use your keyboard’s dictation.'); return }
    const { ExpoSpeechRecognitionModule: module } = await import('expo-speech-recognition')
    if (!module.isRecognitionAvailable()) throw new Error('The device’s speech recognition service is unavailable.')
    const permission = await module.requestPermissionsAsync()
    if (!permission.granted) throw new Error('Allow microphone and speech recognition access in your device settings.')
    if (!active.current) return
    speech.current = module
    subscriptions.current = [
      module.addListener('result', result => {
        if (result.isFinal) void saveTranscript(result.results[0]?.transcript ?? '')
      }),
      module.addListener('error', () => {
        setOpen(true); setStatus('Dictation did not finish. You can paste a transcript.'); setListening(false); disconnect(false)
      }),
      module.addListener('end', () => { setListening(false); disconnect(false) }),
    ]
    try { module.start({ lang: Intl.DateTimeFormat().resolvedOptions().locale, interimResults: false, continuous: false }); setListening(true) }
    catch (error) { disconnect(false); throw error }
  }

  return <>
    <Action label={listening ? 'Stop dictation' : 'Dictate'} secondary disabled={form.busy} onPress={() => void form.run(dictate)} />
    <Action label={open ? 'Hide transcript options' : 'Transcript options'} secondary onPress={() => setOpen(!open)} />
    {open && <Card>
      <Field label="Transcript" multiline value={draft} maxLength={4000} onChangeText={setDraft} />
      <Action label="Insert transcript" secondary disabled={form.busy || !draft.trim()} onPress={() => void form.run(() => saveTranscript(draft))} />
      <Action label="Restore last transcript" secondary disabled={form.busy} onPress={() => void form.run(async () => {
        const saved = await api.v2Service.getVoice(context)
        if (saved?.text) insert.current(saved.text)
        setStatus(saved?.text ? 'Saved transcript inserted.' : 'There is no saved transcript for this form.')
      })} />
      <Action label="Clear saved transcript" secondary disabled={form.busy} onPress={() => void form.run(async () => {
        await api.v2Service.clearVoice(context); setStatus('Saved transcript cleared.')
      })} />
    </Card>}
    <Feedback error={form.error} />
    {!!status && <Copy muted>{status}</Copy>}
  </>
}
