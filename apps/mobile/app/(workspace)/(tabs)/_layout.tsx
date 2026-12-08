import { useEffect, useRef } from 'react'
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native'
import { Tabs } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import { Activity, House, LayoutGrid, Sparkles, Target } from 'lucide-react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { fontFamilies } from '@/theme-tokens'
import { usePalette } from '@/ui'

function CenterCoachIcon({ focused }: { focused: boolean }) {
  const { colors, mode } = usePalette()
  const pulse = useRef(new Animated.Value(1)).current

  useEffect(() => {
    let mounted = true
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!mounted || reduced) return
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.06, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      ).start()
    }).catch(() => {})
    return () => { mounted = false }
  }, [pulse])

  return (
    <Animated.View style={[styles.centerWrap, { transform: [{ scale: pulse }] }]}>
      <LinearGradient
        colors={colors.buttonGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.centerOrb,
          {
            borderColor: focused ? '#FFFFFF' : (mode === 'dark' ? 'rgba(16, 228, 240, 0.7)' : 'rgba(255, 255, 255, 0.9)'),
            shadowColor: colors.accent,
            shadowOpacity: mode === 'dark' ? 0.55 : 0.35,
          },
        ]}
      >
        <Sparkles size={24} color={mode === 'dark' ? '#04121F' : '#FFFFFF'} strokeWidth={2.2} />
      </LinearGradient>
    </Animated.View>
  )
}

export default function Layout() {
  const { colors, mode } = usePalette()
  const insets = useSafeAreaInsets()
  const isDark = mode === 'dark'

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.mutedText,
        tabBarLabelStyle: {
          fontFamily: fontFamilies.semibold,
          fontSize: 10.5,
          marginBottom: Platform.OS === 'android' ? 4 : 0,
        },
        tabBarStyle: {
          backgroundColor: isDark ? 'rgba(8, 28, 44, 0.96)' : 'rgba(255, 255, 255, 0.96)',
          borderTopColor: isDark ? 'rgba(16, 228, 240, 0.22)' : '#CDDFED',
          borderTopWidth: 1,
          height: 62 + Math.max(insets.bottom, 6),
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom, 6),
          shadowColor: isDark ? '#000000' : '#0B3A67',
          shadowOpacity: isDark ? 0.35 : 0.08,
          shadowRadius: 12,
          elevation: 10,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Overview',
          tabBarIcon: ({ color, size }) => <House size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="activities"
        options={{
          title: 'Activities',
          tabBarIcon: ({ color, size }) => <Activity size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="coach"
        options={{
          title: 'AI Coach',
          tabBarIcon: ({ focused }) => <CenterCoachIcon focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: 'Goals',
          tabBarIcon: ({ color, size }) => <Target size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: ({ color, size }) => <LayoutGrid size={size - 1} color={color} />,
        }}
      />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  centerWrap: {
    marginTop: -22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerOrb: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
})
