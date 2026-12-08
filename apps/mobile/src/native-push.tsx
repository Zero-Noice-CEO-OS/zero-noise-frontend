import AsyncStorage from '@react-native-async-storage/async-storage'
import Constants, { ExecutionEnvironment } from 'expo-constants'
import { useRouter } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Feather from '@expo/vector-icons/Feather'
import { useQueryClient } from '@tanstack/react-query'
import { api, useSession } from './session'
import { Action, Feedback, useAction, usePalette } from './ui'
import { getDevicePush, saveDevicePush, unregisterPush } from './push-registration'

const channel = 'workspace'
const projectId = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId
const supportsRemotePush = Platform.OS !== 'web' && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient && typeof projectId === 'string'
const supportsLocalNotifications = Platform.OS !== 'web' && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient

async function configureWorkspaceChannel(notifications: typeof import('expo-notifications')) {
  if (Platform.OS !== 'android') return
  await notifications.setNotificationChannelAsync(channel, {
    name: 'Workspace Alerts & Reminders',
    importance: notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    enableVibrate: true,
    showBadge: true,
    sound: 'default',
    lockscreenVisibility: notifications.AndroidNotificationVisibility.PUBLIC,
  })
}

async function tryRegisterRemoteToken(notifications: typeof import('expo-notifications'), userId: string): Promise<boolean> {
  if (!supportsRemotePush) return false
  try {
    const { data: token } = await notifications.getExpoPushTokenAsync({ projectId })
    await api.notificationService.registerNativeDevice(token)
    await saveDevicePush({ userId, token })
    return true
  } catch {
    // Firebase/FCM or APNs may not be linked in this build yet; local & in-app pop-up alerts still work.
    return false
  }
}

async function enableNotificationsForUser(userId: string, sendConfirmationPopup = false) {
  const notifications = await import('expo-notifications')
  await configureWorkspaceChannel(notifications)
  const permission = await notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: true, allowSound: true },
  })
  if (!permission.granted && permission.ios?.status !== notifications.IosAuthorizationStatus.PROVISIONAL) {
    throw new Error('Notifications are disabled in system settings. Enable them to receive pop-up alerts.')
  }
  const remoteRegistered = await tryRegisterRemoteToken(notifications, userId)
  if (sendConfirmationPopup) {
    await notifications.scheduleNotificationAsync({
      content: {
        title: 'ZERO NOISE Notifications Active',
        body: 'You will now receive pop-up alerts for Deep Work, Check-ins, and AI Coach.',
        sound: 'default',
        data: { screen: 'notifications' },
      },
      trigger: null,
    }).catch(() => {})
  }
  return { granted: true, remoteRegistered }
}

export function DevicePushSettings() {
  const userId = useSession().user?.id
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [note, setNote] = useState('')
  const action = useAction()
  useEffect(() => {
    if (!supportsLocalNotifications || !userId) return
    let active = true
    void (async () => {
      try {
        const token = await getDevicePush(userId)
        if (token && active) { setEnabled(true); return }
        const notifications = await import('expo-notifications')
        const perm = await notifications.getPermissionsAsync()
        if (active) setEnabled(Boolean(perm.granted || perm.ios?.status === notifications.IosAuthorizationStatus.PROVISIONAL))
      } catch {
        if (active) setEnabled(false)
      }
    })()
    return () => { active = false }
  }, [userId])
  if (!supportsLocalNotifications || !userId) return <Text style={{ opacity: 0.7 }}>Device pop-up notifications require a native Android or iOS build.</Text>
  return <>
    <Feedback error={action.error} loading={action.busy} />
    {!!note && <Text style={{ opacity: 0.8, fontSize: 13 }}>{note}</Text>}
    <Action label={enabled ? 'Disable device push' : 'Enable device push'} disabled={action.busy || enabled === null} secondary onPress={() => void action.run(async () => {
      if (enabled) {
        await unregisterPush(userId, api.notificationService.unregisterNativeDevice).catch(() => {})
        setEnabled(false)
        setNote('')
        return
      }
      const res = await enableNotificationsForUser(userId, true)
      setEnabled(true)
      if (!res.remoteRegistered) {
        setNote('Pop-up notifications enabled on this device. Background FCM/APNs push activates once Firebase/APNs credentials are linked.')
      }
    })} />
  </>
}

const allowedScreens: Record<string, string> = {
  notifications: '/notifications',
  home: '/home',
  'deep-work': '/deep-work',
  goals: '/goals',
  reviews: '/reviews',
  coach: '/coach',
  activities: '/activities',
}

export function PushNavigation() {
  const router = useRouter()
  const cache = useQueryClient()
  const { user } = useSession()
  const { colors, mode } = usePalette()
  const insets = useSafeAreaInsets()
  const [promptVisible, setPromptVisible] = useState(false)
  const [banner, setBanner] = useState<{ title: string; body: string; target: string } | null>(null)
  const promptAction = useAction()
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!supportsLocalNotifications || !user?.id) return
    let active = true
    const promptKey = `zero-noise.push.prompted.${user.id}`
    void (async () => {
      try {
        const notifications = await import('expo-notifications')
        await configureWorkspaceChannel(notifications)
        const current = await notifications.getPermissionsAsync()
        const alreadyGranted = current.granted || current.ios?.status === notifications.IosAuthorizationStatus.PROVISIONAL
        if (alreadyGranted) {
          const existing = await getDevicePush(user.id)
          if (!existing) await tryRegisterRemoteToken(notifications, user.id)
          return
        }
        const asked = await AsyncStorage.getItem(promptKey)
        if (!asked && active) setPromptVisible(true)
      } catch {
        // Ignore silent background permission check errors
      }
    })()
    return () => { active = false }
  }, [user?.id])

  useEffect(() => {
    if (!supportsLocalNotifications) return
    let dispose: (() => void) | undefined
    let active = true
    void import('expo-notifications').then(notifications => {
      if (!active) return
      notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      })
      function showToast(title: string, body: string, screen?: unknown) {
        const target = (typeof screen === 'string' && allowedScreens[screen]) || '/notifications'
        setBanner({ title, body, target })
        if (bannerTimer.current) clearTimeout(bannerTimer.current)
        bannerTimer.current = setTimeout(() => setBanner(null), 5000)
      }
      function receive(response: ReturnType<typeof notifications.getLastNotificationResponse>) {
        const screen = response?.notification.request.content.data?.screen
        if (typeof screen !== 'string') return
        const target = allowedScreens[screen]
        if (!target) return
        notifications.clearLastNotificationResponse()
        router.push(target as '/notifications')
      }
      const response = notifications.addNotificationResponseReceivedListener(receive)
      const arrived = notifications.addNotificationReceivedListener(notification => {
        const content = notification.request.content
        showToast(content.title || 'ZERO NOISE', content.body || 'New notification in your workspace.', content.data?.screen)
        void cache.invalidateQueries({ queryKey: ['notifications'] })
      })
      dispose = () => {
        response.remove()
        arrived.remove()
        notifications.setNotificationHandler(null)
        if (bannerTimer.current) clearTimeout(bannerTimer.current)
      }
      receive(notifications.getLastNotificationResponse())
    }).catch(() => {})
    return () => { active = false; dispose?.() }
  }, [router, cache])

  const dismissPrompt = () => {
    if (user?.id) void AsyncStorage.setItem(`zero-noise.push.prompted.${user.id}`, 'dismissed').catch(() => {})
    setPromptVisible(false)
  }

  return <>
    {banner && <View pointerEvents="box-none" style={[styles.toastWrap, { top: Math.max(insets.top + 8, 16) }]}>
      <Pressable
        accessibilityRole="alert"
        onPress={() => { const t = banner.target; setBanner(null); router.push(t as '/notifications') }}
        style={[styles.toast, { backgroundColor: colors.panel, borderColor: colors.accent }]}
      >
        <Text style={{ color: colors.accent, fontWeight: '800', fontSize: 13 }}>{banner.title}</Text>
        <Text style={{ color: colors.text, fontSize: 14, lineHeight: 19 }}>{banner.body}</Text>
        <Text style={{ color: colors.muted, fontSize: 12 }}>Tap to open</Text>
      </Pressable>
    </View>}
    <Modal visible={promptVisible} transparent animationType="fade" onRequestClose={dismissPrompt}>
      <View style={styles.backdrop}>
        <View style={[styles.dialog, { backgroundColor: colors.panel, borderColor: colors.border }]}>
          <View style={[styles.iconCircle, { backgroundColor: mode === 'dark' ? '#0f2d4d' : '#dcebff' }]}>
            <Feather name="bell" size={26} color={colors.accent} />
          </View>
          <Text style={[styles.dialogTitle, { color: colors.text }]}>Stay updated with ZERO NOISE</Text>
          <Text style={[styles.dialogBody, { color: colors.muted }]}>
            Allow notifications to receive timely reminders for Deep Work blocks, Morning Check-ins, Goal milestones, and AI Coach insights.
          </Text>
          <Feedback error={promptAction.error} loading={promptAction.busy} />
          <Action label="Allow Notifications" disabled={promptAction.busy} onPress={() => void promptAction.run(async () => {
            if (!user?.id) return
            await enableNotificationsForUser(user.id, true)
            await AsyncStorage.setItem(`zero-noise.push.prompted.${user.id}`, 'granted')
            setPromptVisible(false)
          })} />
          <Action label="Not Now" secondary disabled={promptAction.busy} onPress={dismissPrompt} />
        </View>
      </View>
    </Modal>
  </>
}

const styles = StyleSheet.create({
  toastWrap: { position: 'absolute', left: 16, right: 16, zIndex: 999, alignItems: 'center' },
  toast: { width: '100%', maxWidth: 520, borderWidth: 1.5, borderRadius: 16, padding: 14, gap: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, elevation: 6 },
  backdrop: { flex: 1, backgroundColor: 'rgba(6, 18, 32, 0.65)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  dialog: { width: '100%', maxWidth: 400, borderWidth: 1, borderRadius: 22, padding: 22, gap: 12, alignItems: 'stretch' },
  iconCircle: { width: 52, height: 52, borderRadius: 26, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  dialogTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  dialogBody: { fontSize: 15, lineHeight: 22, textAlign: 'center', marginBottom: 4 },
})
