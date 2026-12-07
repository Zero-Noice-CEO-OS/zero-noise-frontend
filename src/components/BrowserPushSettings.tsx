'use client'

import { useEffect, useState } from 'react'
import { notificationService } from '@/services/notification-service'

function workerUrl() {
  const settingsPath = window.location.pathname.replace(/\/settings\/?$/, '/')
  return new URL('notification-worker.js', new URL(settingsPath, window.location.origin))
}

function browserSupportsPush() {
  return window.isSecureContext && 'serviceWorker' in navigator &&
    'PushManager' in window && 'Notification' in window
}

function applicationKey(publicKey: string) {
  return Uint8Array.from(atob(publicKey.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0))
}

function usesKey(subscription: PushSubscription, key: Uint8Array) {
  const saved = subscription.options.applicationServerKey
  return !!saved && saved.byteLength === key.length && new Uint8Array(saved).every((value, i) => value === key[i])
}

async function currentSubscription() {
  const scope = new URL('.', workerUrl()).href
  const registration = await navigator.serviceWorker.getRegistration(scope)
  return registration?.scope === scope ? registration.pushManager.getSubscription() : null
}

export default function BrowserPushSettings() {
  const [enabled, setEnabled] = useState(false)
  const [publicKey, setPublicKey] = useState<string | null>(null)
  const [busy, setBusy] = useState(true)
  const [message, setMessage] = useState('')
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        if (!browserSupportsPush()) {
          if (active) setMessage('Browser push requires a supported browser and a secure connection.')
          return
        }
        const subscription = await currentSubscription()
        const config = await notificationService.getPushStatus(subscription?.endpoint)
        if (!active) return
        setPublicKey(config.publicKey)
        setEnabled(!!(config.enabled && subscription && config.publicKey &&
          usesKey(subscription, applicationKey(config.publicKey))))
        if (!config.publicKey) setMessage('Browser push is unavailable on this deployment.')
        else if (Notification.permission === 'denied') setMessage('Allow notifications in your browser’s site settings.')
      } catch {
        if (active) {
          setLoadFailed(true)
          setMessage('Could not check browser push settings.')
        }
      } finally {
        if (active) setBusy(false)
      }
    }
    void load()
    return () => { active = false }
  }, [loadAttempt])

  async function toggle() {
    if (!publicKey) return
    setBusy(true)
    setMessage('')
    try {
      if (enabled) {
        const subscription = await currentSubscription()
        if (subscription) {
          await notificationService.unsubscribeFromPush(subscription.endpoint)
        }
        setEnabled(false)
      } else {
        const permission = await Notification.requestPermission()
        if (permission !== 'granted') {
          setMessage('Allow notifications in your browser’s site settings, then try again.')
          return
        }
        await navigator.serviceWorker.register(workerUrl())
        const registration = await navigator.serviceWorker.ready
        const key = applicationKey(publicKey)
        let subscription = await registration.pushManager.getSubscription()
        if (subscription && !usesKey(subscription, key)) {
          await notificationService.unsubscribeFromPush(subscription.endpoint)
          await subscription.unsubscribe()
          subscription = null
        }
        subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
        const { p256dh, auth } = subscription.toJSON().keys ?? {}
        if (!p256dh || !auth) throw new Error('Push subscription keys missing')
        await notificationService.subscribeToPush(subscription.endpoint, p256dh, auth)
        setEnabled(true)
      }
    } catch {
      setMessage('Could not update browser push reminders. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex items-center justify-between gap-4 py-5">
      <div className="space-y-1">
        <p className="text-sm font-bold text-[#111735] dark:text-white">Browser Push Reminders</p>
        <p className="text-xs sm:text-sm text-[#47516D] dark:text-[#B9C4DE]">
          Receive morning, deep-work, and evening reminders on this browser.
        </p>
        {message && <p role="status" className="text-xs text-[#47516D] dark:text-[#B9C4DE]">{message}</p>}
        {loadFailed && (
          <button type="button" className="text-xs font-semibold underline" onClick={() => {
            setBusy(true)
            setLoadFailed(false)
            setMessage('')
            setLoadAttempt((attempt) => attempt + 1)
          }}>
            Try again
          </button>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-label="Browser Push Reminders"
        aria-checked={enabled}
        disabled={busy || !publicKey}
        onClick={() => void toggle()}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors focus-visible:ring-2 focus-visible:ring-[#6C3BFF] disabled:opacity-50 ${
          enabled ? 'bg-[#6C3BFF] dark:bg-[#00DDF1]' : 'bg-[#CBD5E1] dark:bg-white/20'
        }`}
      >
        <span className={`h-5 w-5 transform rounded-full bg-white shadow transition ${
          enabled ? 'translate-x-5' : 'translate-x-0'
        }`} />
      </button>
    </div>
  )
}
