import { useEffect, useRef } from 'react'
import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Svg, { Circle, Defs, Ellipse, LinearGradient as SvgGradient, Path, RadialGradient, Stop } from 'react-native-svg'
import { mobileTokens, type ThemeMode } from './theme-tokens'

export type AmbientIntensity = 'splash' | 'auth' | 'overview' | 'coach' | 'minimal'

export function AmbientWaveBackground({
  mode,
  intensity = 'minimal',
}: {
  mode: ThemeMode
  intensity?: AmbientIntensity
}) {
  const palette = mobileTokens[mode]
  const drift = useRef(new Animated.Value(0)).current
  const pulse = useRef(new Animated.Value(0.85)).current

  useEffect(() => {
    if (intensity === 'minimal') return
    let mounted = true
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!mounted || reduced) return
      const duration = intensity === 'splash' ? 4800 : intensity === 'auth' ? 7000 : 9000
      Animated.loop(
        Animated.sequence([
          Animated.timing(drift, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(drift, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      ).start()
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: duration * 0.7, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0.85, duration: duration * 0.7, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
      ).start()
    }).catch(() => {})
    return () => { mounted = false }
  }, [intensity, drift, pulse])

  const translateY = drift.interpolate({ inputRange: [0, 1], outputRange: [0, -10] })
  const waveOpacity = intensity === 'splash' ? 0.95 : intensity === 'auth' ? 0.75 : intensity === 'overview' ? 0.45 : intensity === 'coach' ? 0.38 : 0.25
  const isDark = mode === 'dark'

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={palette.ambientGradient}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Upper luminous arc & orbital geometry */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: waveOpacity, transform: [{ translateY }] }]}>
        <Svg width="100%" height="100%" viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice">
          <Defs>
            <RadialGradient id="orbGlow" cx="50%" cy="28%" r="46%">
              <Stop offset="0%" stopColor={isDark ? '#10E4F0' : '#00B8C8'} stopOpacity={isDark ? '0.24' : '0.18'} />
              <Stop offset="60%" stopColor={isDark ? '#087DEB' : '#0865CB'} stopOpacity={isDark ? '0.09' : '0.08'} />
              <Stop offset="100%" stopColor={palette.background} stopOpacity="0" />
            </RadialGradient>
            <SvgGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor={isDark ? '#087DEB' : '#7FD6F7'} stopOpacity="0.12" />
              <Stop offset="50%" stopColor={isDark ? '#10E4F0' : '#00B8C8'} stopOpacity={isDark ? '0.36' : '0.28'} />
              <Stop offset="100%" stopColor={isDark ? '#087DEB' : '#0865CB'} stopOpacity="0.14" />
            </SvgGradient>
            <SvgGradient id="planeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={isDark ? '#10E4F0' : '#FFFFFF'} stopOpacity={isDark ? '0.14' : '0.65'} />
              <Stop offset="100%" stopColor={isDark ? '#087DEB' : '#BFE2FF'} stopOpacity={isDark ? '0.03' : '0.18'} />
            </SvgGradient>
          </Defs>

          <Circle cx="200" cy="220" r="210" fill="url(#orbGlow)" />

          {/* Subtle orbital lines */}
          <Ellipse
            cx="200"
            cy="240"
            rx="195"
            ry="120"
            stroke={isDark ? '#10E4F0' : '#008DAD'}
            strokeOpacity={isDark ? '0.18' : '0.16'}
            strokeWidth="1"
            fill="none"
            transform="rotate(-18 200 240)"
          />
          <Ellipse
            cx="200"
            cy="240"
            rx="155"
            ry="155"
            stroke={isDark ? '#087DEB' : '#0865CB'}
            strokeOpacity={isDark ? '0.16' : '0.12'}
            strokeWidth="1"
            strokeDasharray="4 6"
            fill="none"
          />

          {/* Translucent geometric glass plane */}
          <Path
            d="M -20 180 Q 190 95 430 165 L 430 330 Q 190 250 -20 320 Z"
            fill="url(#planeGrad)"
          />

          {/* Particle highlights */}
          <Circle cx="76" cy="175" r="2.2" fill={palette.accent} fillOpacity="0.7" />
          <Circle cx="322" cy="148" r="2.6" fill={palette.accent} fillOpacity="0.8" />
          <Circle cx="344" cy="295" r="1.8" fill={palette.blueAccent} fillOpacity="0.65" />
          <Circle cx="58" cy="312" r="1.6" fill={palette.accent} fillOpacity="0.55" />

          {/* Lower flowing wave mesh */}
          <Path
            d="M -20 715 Q 110 660 225 718 T 430 695 L 430 880 L -20 880 Z"
            fill="url(#waveGrad)"
          />
          <Path
            d="M -20 742 Q 120 785 245 725 T 430 740"
            stroke={isDark ? '#10E4F0' : '#008DAD'}
            strokeOpacity={isDark ? '0.45' : '0.35'}
            strokeWidth="1.4"
            fill="none"
          />
          <Path
            d="M -20 770 Q 130 720 265 765 T 430 755"
            stroke={isDark ? '#087DEB' : '#0865CB'}
            strokeOpacity={isDark ? '0.32' : '0.24'}
            strokeWidth="1"
            strokeDasharray="2 5"
            fill="none"
          />
        </Svg>
      </Animated.View>
    </View>
  )
}

export function OrbitalHeroVisual({ mode, size = 148 }: { mode: ThemeMode; size?: number }) {
  const palette = mobileTokens[mode]
  const isDark = mode === 'dark'
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 180 180" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="heroOrb" cx="50%" cy="45%" r="50%">
            <Stop offset="0%" stopColor={isDark ? '#10E4F0' : '#FFFFFF'} stopOpacity={isDark ? '0.32' : '0.92'} />
            <Stop offset="70%" stopColor={isDark ? '#087DEB' : '#BFE4FF'} stopOpacity={isDark ? '0.18' : '0.45'} />
            <Stop offset="100%" stopColor={palette.background} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx="90" cy="90" r="68" fill="url(#heroOrb)" stroke={palette.accent} strokeOpacity={isDark ? '0.45' : '0.35'} strokeWidth="1.2" />
        <Ellipse cx="90" cy="90" rx="84" ry="32" stroke={palette.accent} strokeOpacity="0.5" strokeWidth="1.2" fill="none" transform="rotate(-22 90 90)" />
        <Circle cx="162" cy="61" r="3.2" fill={palette.accent} />
        <Circle cx="24" cy="118" r="2.4" fill={palette.blueAccent} />
      </Svg>
      <Image
        accessibilityLabel="ZERO NOISE mark"
        resizeMode="contain"
        source={require('../assets/logo.png')}
        style={{ width: size * 0.56, height: size * 0.28 }}
      />
    </View>
  )
}
