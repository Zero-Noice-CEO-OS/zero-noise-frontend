import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { useFonts } from 'expo-font'
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope'
import { IBMPlexMono_600SemiBold, IBMPlexMono_700Bold } from '@expo-google-fonts/ibm-plex-mono'
import { SessionProvider } from '@/session'
import { Action, AppearanceProvider, Card, Copy, Screen, usePalette } from '@/ui'

class RootErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidCatch(_error: Error, _info: ErrorInfo) {}
  render() {
    if (this.state.error) {
      return (
        <Screen title="Something went wrong" topSafe>
          <Card title="Recovered safely">
            <Copy>{this.state.error.message || 'An unexpected error occurred on this screen.'}</Copy>
            <Action label="Reload screen" onPress={() => this.setState({ error: null })} />
          </Card>
        </Screen>
      )
    }
    return this.props.children
  }
}

function Navigation() {
  const { colors, mode } = usePalette()
  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
          headerBackButtonDisplayMode: 'minimal',
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="support" options={{ title: 'Resources' }} />
        <Stack.Screen name="resource" options={{ title: 'Resources' }} />
        <Stack.Screen name="(workspace)" options={{ headerShown: false }} />
      </Stack>
    </>
  )
}

export default function Layout() {
  useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    IBMPlexMono_600SemiBold,
    IBMPlexMono_700Bold,
  })
  return (
    <SafeAreaProvider>
      <AppearanceProvider>
        <RootErrorBoundary>
          <SessionProvider>
            <Navigation />
          </SessionProvider>
        </RootErrorBoundary>
      </AppearanceProvider>
    </SafeAreaProvider>
  )
}
