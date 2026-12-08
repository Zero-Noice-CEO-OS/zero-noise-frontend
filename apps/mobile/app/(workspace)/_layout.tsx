import { Redirect, Stack } from 'expo-router'
import { requiresOnboarding } from '@zero-noise/auth'
import { useSession } from '@/session'
import { Feedback, Screen, usePalette } from '@/ui'
import { PushNavigation } from '@/native-push'

export default function Layout() {
  const { loading, user } = useSession()
  const { colors } = usePalette()
  if (loading) return <Screen title="ZERO NOISE" brand><Feedback loading /></Screen>
  if (!user) return <Redirect href="/login" />
  if (requiresOnboarding(user)) return <Redirect href="/onboarding" />
  return <><PushNavigation /><Stack screenOptions={{ headerTintColor: colors.text, headerStyle: { backgroundColor: colors.background }, headerShadowVisible: false, headerBackButtonDisplayMode: 'minimal' }}>
    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    <Stack.Screen name="activities/[id]" options={{ title: 'Activity details' }} />
    <Stack.Screen name="activity-history" options={{ title: 'Activity history' }} />
    <Stack.Screen name="deep-work-history" options={{ title: 'Deep Work history' }} />
    <Stack.Screen name="goals/[id]" options={{ title: 'Goal details' }} />
    <Stack.Screen name="skills/index" options={{ title: 'Skills' }} />
    <Stack.Screen name="skills/[id]" options={{ title: 'Skill details' }} />
    <Stack.Screen name="deep-work" options={{ title: 'Deep Work' }} />
    <Stack.Screen name="reviews" options={{ title: 'Reviews' }} />
    <Stack.Screen name="review-detail" options={{ title: 'Review details' }} />
    <Stack.Screen name="settings" options={{ title: 'Settings' }} />
    <Stack.Screen name="subscription" options={{ title: 'Subscription' }} />
    <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
    <Stack.Screen name="workspace-tools" options={{ title: 'Workspace Tools' }} />
    <Stack.Screen name="teams" options={{ title: 'Teams' }} />
    <Stack.Screen name="enterprise-analytics" options={{ title: 'Enterprise Analytics' }} />
    <Stack.Screen name="progress" options={{ title: 'Performance overview' }} />
    <Stack.Screen name="search" options={{ title: 'Search workspace', presentation: 'modal' }} />
    <Stack.Screen name="organization-billing" options={{ title: 'Organization plans' }} />
  </Stack></>
}
