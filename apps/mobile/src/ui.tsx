import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  ActivityIndicator,
  Animated,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
  useWindowDimensions,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Polygon, Line, Stop } from 'react-native-svg'
import { formError } from '@zero-noise/api/form-error'
import { AmbientWaveBackground, type AmbientIntensity } from './ambient-background'
import { fontFamilies, mobileTokens, radii, spacing, type MobilePalette, type ThemeMode, type ThemePreference } from './theme-tokens'

export type { ThemeMode, ThemePreference }

const Appearance = createContext<{
  mode: ThemeMode
  preference: ThemePreference
  setMode: (next: ThemePreference) => void
  colors: MobilePalette
}>({
  mode: 'dark',
  preference: 'dark',
  setMode: () => {},
  colors: mobileTokens.dark,
})

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme()
  const [preference, setPreference] = useState<ThemePreference>('dark')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let active = true
    void AsyncStorage.getItem('zero-noise.theme')
      .then((value) => {
        if (!active) return
        if (value === 'light' || value === 'dark' || value === 'system') {
          setPreference(value)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true)
      })
    return () => { active = false }
  }, [])

  const chooseMode = (next: ThemePreference) => {
    setPreference(next)
    void AsyncStorage.setItem('zero-noise.theme', next).catch(() => {})
  }

  const resolved: ThemeMode = preference === 'system' ? (system === 'light' ? 'light' : 'dark') : preference
  if (!loaded) {
    return <View style={{ flex: 1, backgroundColor: mobileTokens[resolved].background }} />
  }

  return (
    <Appearance.Provider value={{ mode: resolved, preference, setMode: chooseMode, colors: mobileTokens[resolved] }}>
      {children}
    </Appearance.Provider>
  )
}

export function usePalette() {
  return useContext(Appearance)
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Image
      accessibilityLabel="ZERO NOISE"
      resizeMode="contain"
      style={compact ? styles.logoCompact : styles.logo}
      source={require('../assets/logo.png')}
    />
  )
}

export function BrandLockup({ compact = false }: { compact?: boolean }) {
  const { colors } = usePalette()
  return (
    <View style={styles.brandLockup}>
      <Image
        accessibilityLabel="ZERO NOISE"
        resizeMode="contain"
        style={compact ? { width: 92, height: 24 } : { width: 120, height: 30 }}
        source={require('../assets/logo.png')}
      />
      {!compact && (
        <Text style={{ color: colors.text, fontFamily: fontFamilies.extrabold, fontSize: 15, letterSpacing: 0.6 }}>
          ZERO NOISE
        </Text>
      )}
    </View>
  )
}

export type GlassVariant = 'kpi' | 'card' | 'featured' | 'inset' | 'popover'

export function GlassSurface({
  children,
  variant = 'card',
  style,
}: {
  children: ReactNode
  variant?: GlassVariant
  style?: StyleProp<ViewStyle>
}) {
  const { colors, mode } = usePalette()
  const isDark = mode === 'dark'
  const radius = variant === 'inset' ? radii.input : radii[variant]
  const bg = variant === 'featured'
    ? (isDark ? 'rgba(22, 50, 73, 0.88)' : 'rgba(247, 251, 255, 0.94)')
    : variant === 'inset'
      ? colors.insetSurface
      : variant === 'popover'
        ? (isDark ? 'rgba(16, 40, 59, 0.96)' : 'rgba(255, 255, 255, 0.98)')
        : colors.surfaceTranslucent
  const borderColor = variant === 'featured'
    ? (isDark ? 'rgba(16, 228, 240, 0.45)' : 'rgba(0, 141, 173, 0.35)')
    : colors.borderSubtle

  return (
    <View
      style={[
        styles.glassBase,
        {
          borderRadius: radius,
          backgroundColor: bg,
          borderColor,
          shadowColor: isDark ? '#000000' : '#0B3A67',
          shadowOpacity: isDark ? 0.28 : 0.08,
          shadowRadius: variant === 'featured' ? 18 : 12,
          shadowOffset: { width: 0, height: variant === 'featured' ? 8 : 4 },
          elevation: variant === 'featured' ? 6 : 3,
        },
        style,
      ]}
    >
      {children}
    </View>
  )
}

export function Screen({
  title,
  subtitle,
  children,
  brand = false,
  topSafe = false,
  ambient = 'minimal',
  header,
  footer,
  noScroll = false,
}: {
  title?: string
  subtitle?: string
  children?: ReactNode
  brand?: boolean
  topSafe?: boolean
  ambient?: AmbientIntensity
  header?: ReactNode
  footer?: ReactNode
  noScroll?: boolean
}) {
  const { mode, colors } = usePalette()
  const { width } = useWindowDimensions()
  const horizontalPad = width < 380 ? spacing.screenXSmall : spacing.screenX

  const content = (
    <View style={[styles.body, { paddingHorizontal: horizontalPad }]}>
      {brand && !header && <Brand />}
      {!!title && (
        <View style={styles.heading}>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
            {title}
          </Text>
          {!!subtitle && <Text style={[styles.subtitle, { color: colors.secondaryText }]}>{subtitle}</Text>}
        </View>
      )}
      {children}
    </View>
  )

  return (
    <View style={styles.fill}>
      <AmbientWaveBackground mode={mode} intensity={ambient} />
      <SafeAreaView edges={topSafe ? ['top', 'left', 'right', 'bottom'] : ['left', 'right']} style={styles.fill}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
          {header}
          {noScroll ? (
            <View style={[styles.fill, { paddingHorizontal: horizontalPad }]}>{children}</View>
          ) : (
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollWrap}>
              {content}
            </ScrollView>
          )}
          {footer}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  )
}

export function Card({
  title,
  children,
  variant = 'card',
  right,
  style,
}: {
  title?: string
  children?: ReactNode
  variant?: GlassVariant
  right?: ReactNode
  style?: StyleProp<ViewStyle>
}) {
  const { colors } = usePalette()
  return (
    <GlassSurface variant={variant} style={[styles.cardPad, style]}>
      {(title || right) && (
        <View style={styles.rowBetween}>
          {!!title && (
            <Text accessibilityRole="header" style={[styles.cardTitle, { color: colors.text }]}>
              {title}
            </Text>
          )}
          {right}
        </View>
      )}
      {children}
    </GlassSurface>
  )
}

export function Copy({
  children,
  muted = false,
  mono = false,
  style,
}: {
  children: ReactNode
  muted?: boolean
  mono?: boolean
  style?: StyleProp<any>
}) {
  const { colors } = usePalette()
  return (
    <Text
      style={[
        styles.text,
        {
          color: muted ? colors.secondaryText : colors.text,
          fontFamily: mono ? fontFamilies.mono : fontFamilies.regular,
        },
        style,
      ]}
    >
      {children}
    </Text>
  )
}

export function Field({
  label,
  leftIcon,
  rightAction,
  ...props
}: TextInputProps & {
  label: string
  leftIcon?: ReactNode
  rightAction?: ReactNode
}) {
  const { colors } = usePalette()
  const [focused, setFocused] = useState(false)
  return (
    <View style={styles.field}>
      {!!label && <Text style={[styles.fieldLabel, { color: colors.secondaryText }]}>{label}</Text>}
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: colors.insetSurface,
            borderColor: focused ? colors.accent : colors.borderSubtle,
            minHeight: props.multiline ? 92 : spacing.inputHeight,
          },
        ]}
      >
        {leftIcon && <View style={styles.inputIcon}>{leftIcon}</View>}
        <TextInput
          {...props}
          accessibilityLabel={label}
          placeholderTextColor={colors.mutedText}
          onFocus={(e) => { setFocused(true); props.onFocus?.(e) }}
          onBlur={(e) => { setFocused(false); props.onBlur?.(e) }}
          style={[
            styles.inputInner,
            {
              color: colors.text,
              textAlignVertical: props.multiline ? 'top' : 'center',
            },
          ]}
        />
        {rightAction && <View style={styles.inputIcon}>{rightAction}</View>}
      </View>
    </View>
  )
}

export function GlowButton({
  label,
  onPress,
  disabled = false,
  icon,
  compact = false,
}: {
  label: string
  onPress: () => void
  disabled?: boolean
  icon?: ReactNode
  compact?: boolean
}) {
  const { colors, mode } = usePalette()
  const scale = useRef(new Animated.Value(1)).current
  const pressIn = () => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start()
  const pressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start()

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        style={{ opacity: disabled ? 0.5 : 1 }}
      >
        <LinearGradient
          colors={disabled ? [colors.disabledSurface, colors.disabledSurface] : colors.buttonGradient}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[
            styles.buttonBase,
            compact && styles.buttonCompact,
            !disabled && {
              shadowColor: colors.accent,
              shadowOpacity: mode === 'dark' ? 0.35 : 0.25,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 4 },
              elevation: 4,
            },
          ]}
        >
          <View style={styles.buttonInner}>
            <Text style={[styles.buttonLabel, { color: disabled ? colors.disabledText : (mode === 'dark' ? '#04121F' : '#FFFFFF') }]}>
              {label}
            </Text>
            {icon}
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  )
}

export function SecondaryButton({
  label,
  onPress,
  disabled = false,
  icon,
  compact = false,
  selected = false,
}: {
  label: string
  onPress: () => void
  disabled?: boolean
  icon?: ReactNode
  compact?: boolean
  selected?: boolean
}) {
  const { colors, mode } = usePalette()
  const scale = useRef(new Animated.Value(1)).current
  const pressIn = () => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start()
  const pressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start()

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        style={[
          styles.buttonBase,
          compact && styles.buttonCompact,
          {
            backgroundColor: selected
              ? (mode === 'dark' ? 'rgba(16, 228, 240, 0.16)' : 'rgba(0, 141, 173, 0.12)')
              : colors.surfaceTranslucent,
            borderWidth: 1,
            borderColor: selected ? colors.accent : colors.borderSubtle,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        <View style={styles.buttonInner}>
          {icon}
          <Text style={[styles.buttonLabel, { color: selected ? colors.accent : colors.text }, compact && { fontSize: 13 }]}>
            {label}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  )
}

export function Action({
  label,
  onPress,
  secondary = false,
  disabled = false,
  icon,
  compact = false,
}: {
  label: string
  onPress: () => void
  secondary?: boolean
  disabled?: boolean
  icon?: ReactNode
  compact?: boolean
}) {
  if (secondary) {
    return <SecondaryButton label={label} onPress={onPress} disabled={disabled} icon={icon} compact={compact} />
  }
  return <GlowButton label={label} onPress={onPress} disabled={disabled} icon={icon} compact={compact} />
}

export function Choices({
  options,
  value,
  onChange,
}: {
  options: readonly string[]
  value: string
  onChange: (next: string) => void
}) {
  return (
    <View style={styles.choices}>
      {options.map((option) => (
        <SecondaryButton
          key={option}
          compact
          selected={value === option}
          label={option}
          onPress={() => onChange(option)}
        />
      ))}
    </View>
  )
}

export function Feedback({ error, loading }: { error?: unknown; loading?: boolean }) {
  const { colors } = usePalette()
  if (loading) return <ActivityIndicator accessibilityLabel="Loading" color={colors.accent} />
  if (!error) return null
  return (
    <GlassSurface variant="inset" style={{ padding: 12, borderColor: colors.error }}>
      <Text accessibilityRole="alert" style={{ color: colors.error, fontFamily: fontFamilies.medium, fontSize: 14 }}>
        {formError(error, error instanceof Error && !('config' in error) ? error.message : 'Something went wrong. Try again.')}
      </Text>
    </GlassSurface>
  )
}

export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>()
  async function run(work: () => Promise<unknown>) {
    if (busy) return
    setBusy(true)
    setError(undefined)
    try {
      await work()
    } catch (failure) {
      setError(failure)
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, run }
}

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'accent' | 'danger' | 'success' | 'warn' }) {
  const { colors, mode } = usePalette()
  const palette = {
    neutral: { bg: colors.insetSurface, border: colors.borderSubtle, text: colors.secondaryText },
    accent: { bg: mode === 'dark' ? 'rgba(16, 228, 240, 0.14)' : 'rgba(0, 141, 173, 0.12)', border: colors.accent, text: colors.accent },
    danger: { bg: mode === 'dark' ? 'rgba(240, 120, 130, 0.14)' : 'rgba(195, 74, 89, 0.10)', border: colors.error, text: colors.error },
    success: { bg: mode === 'dark' ? 'rgba(60, 221, 170, 0.14)' : 'rgba(21, 137, 104, 0.10)', border: colors.success, text: colors.success },
    warn: { bg: mode === 'dark' ? 'rgba(242, 179, 93, 0.14)' : 'rgba(166, 107, 33, 0.10)', border: colors.warning, text: colors.warning },
  }[tone]
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg, borderColor: palette.border }]}>
      <Text style={{ color: palette.text, fontSize: 12, fontFamily: fontFamilies.bold }}>{label}</Text>
    </View>
  )
}

export function ProgressBar({ value, max = 100, tone = 'accent' }: { value: number; max?: number; tone?: 'accent' | 'danger' | 'success' | 'warn' }) {
  const { colors } = usePalette()
  const pct = Math.min(100, Math.max(0, max > 0 ? (value / max) * 100 : 0))
  const fill = tone === 'danger' ? colors.error : tone === 'success' ? colors.success : tone === 'warn' ? colors.warning : colors.accent
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max, now: Math.round(value) }}
      style={[styles.track, { backgroundColor: colors.insetSurface, borderColor: colors.borderSubtle }]}
    >
      <View style={{ width: `${pct}%`, height: '100%', backgroundColor: fill, borderRadius: 999 }} />
    </View>
  )
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <View style={styles.statGrid}>{children}</View>
}

export function StatTile({
  label,
  value,
  detail,
  progress,
  badge,
  icon,
}: {
  label: string
  value: string
  detail?: string
  progress?: number
  badge?: { label: string; tone?: 'neutral' | 'accent' | 'danger' | 'success' | 'warn' }
  icon?: ReactNode
}) {
  const { colors } = usePalette()
  const { width } = useWindowDimensions()
  const twoCol = width >= 350
  return (
    <GlassSurface
      variant="kpi"
      style={[styles.statTile, twoCol && { flexBasis: width >= 700 ? '23%' : '47%', flexGrow: 1 }]}
    >
      <View style={styles.rowBetween}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
          {icon}
          <Text numberOfLines={1} style={{ color: colors.secondaryText, fontSize: 12, fontFamily: fontFamilies.semibold }}>
            {label}
          </Text>
        </View>
        {badge && <Badge label={badge.label} tone={badge.tone} />}
      </View>
      <Text style={{ color: colors.text, fontSize: 24, fontFamily: fontFamilies.monoBold }}>{value}</Text>
      {progress !== undefined && <ProgressBar value={progress} />}
      {detail && <Text style={{ color: colors.mutedText, fontSize: 12, fontFamily: fontFamilies.medium }}>{detail}</Text>}
    </GlassSurface>
  )
}

export function CircularGauge({
  value,
  max = 100,
  size = 132,
  label,
  centerText,
  subText,
}: {
  value: number
  max?: number
  size?: number
  label?: string
  centerText: string
  subText?: string
}) {
  const { colors, mode } = usePalette()
  const strokeWidth = 11
  const r = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * r
  const pct = Math.min(1, Math.max(0, max > 0 ? value / max : 0))
  const offset = circumference * (1 - pct)

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={colors.buttonGradient[0]} />
            <Stop offset="100%" stopColor={colors.buttonGradient[1]} />
          </SvgGradient>
        </Defs>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={mode === 'dark' ? 'rgba(43, 82, 103, 0.45)' : 'rgba(205, 223, 237, 0.8)'}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#gaugeGrad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          fill="none"
        />
      </Svg>
      <View style={{ alignItems: 'center' }}>
        {!!label && <Text style={{ color: colors.secondaryText, fontSize: 11, fontFamily: fontFamilies.semibold }}>{label}</Text>}
        <Text style={{ color: colors.text, fontSize: 26, fontFamily: fontFamilies.monoBold }}>{centerText}</Text>
        {!!subText && <Text style={{ color: colors.success, fontSize: 11, fontFamily: fontFamilies.semibold }}>{subText}</Text>}
      </View>
    </View>
  )
}

export function DonutChart({
  segments,
  centerLabel,
  size = 112,
}: {
  segments: Array<{ label: string; value: number; color: string }>
  centerLabel: string
  size?: number
}) {
  const { colors } = usePalette()
  const total = segments.reduce((s, x) => s + Math.max(0, x.value), 0)
  const strokeWidth = 14
  const r = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * r
  let accumulated = 0

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.borderSubtle} strokeWidth={strokeWidth} fill="none" />
          {total > 0 && segments.map((seg) => {
            const frac = seg.value / total
            const dash = frac * circumference
            const rot = (accumulated / total) * 360 - 90
            accumulated += seg.value
            return (
              <Circle
                key={seg.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${dash} ${circumference}`}
                transform={`rotate(${rot} ${size / 2} ${size / 2})`}
                fill="none"
              />
            )
          })}
        </Svg>
        <Text style={{ position: 'absolute', color: colors.text, fontSize: 14, fontFamily: fontFamilies.monoBold }}>
          {centerLabel}
        </Text>
      </View>
      <View style={{ flex: 1, minWidth: 140, gap: 6 }}>
        {segments.map((seg) => (
          <View key={seg.label} style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: seg.color }} />
              <Text style={{ color: colors.secondaryText, fontSize: 13, fontFamily: fontFamilies.medium }}>{seg.label}</Text>
            </View>
            <Text style={{ color: colors.text, fontSize: 13, fontFamily: fontFamilies.mono }}>
              {total > 0 ? `${Math.round((seg.value / total) * 100)}%` : '0%'}
            </Text>
          </View>
        ))}
      </View>
    </View>
  )
}

export function AreaLineChart({
  points,
  maximum = 100,
  unit = '',
}: {
  points: Array<{ label: string; value: number | null }>
  maximum?: number
  unit?: string
}) {
  const { colors } = usePalette()
  const [selected, setSelected] = useState<number | null>(null)
  const valid = points.filter((p) => p.value !== null)
  if (!valid.length) return <Copy muted>No trend data for this period yet.</Copy>

  const w = 300
  const h = 110
  const padX = 12
  const padY = 12
  const maxVal = Math.max(1, maximum)
  const coords = points.map((p, idx) => {
    const x = points.length === 1 ? w / 2 : padX + (idx / (points.length - 1)) * (w - padX * 2)
    const y = h - padY - ((Math.max(0, p.value ?? 0) / maxVal) * (h - padY * 2))
    return { x, y, ...p }
  })
  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ')
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${h - padY} L ${coords[0].x} ${h - padY} Z`
  const active = selected !== null ? coords[selected] : null

  return (
    <View style={{ gap: 6 }}>
      <Svg width="100%" height={124} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <SvgGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={colors.accent} stopOpacity="0.35" />
            <Stop offset="100%" stopColor={colors.accent} stopOpacity="0.02" />
          </SvgGradient>
        </Defs>
        {[0.25, 0.5, 0.75].map((ratio) => (
          <Line
            key={ratio}
            x1={padX}
            y1={h - padY - ratio * (h - padY * 2)}
            x2={w - padX}
            y2={h - padY - ratio * (h - padY * 2)}
            stroke={colors.borderSubtle}
            strokeDasharray="3 4"
            strokeWidth="1"
          />
        ))}
        <Path d={areaPath} fill="url(#areaFill)" />
        <Path d={linePath} stroke={colors.accent} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {coords.map((c, idx) => (
          <Circle
            key={idx}
            cx={c.x}
            cy={c.y}
            r={selected === idx ? 5.5 : 3.5}
            fill={selected === idx ? colors.blueAccent : colors.accent}
            stroke={colors.surface}
            strokeWidth="1.5"
            onPress={() => setSelected(idx)}
          />
        ))}
      </Svg>
      <View style={styles.rowBetween}>
        {coords.filter((_, i) => i === 0 || i === Math.floor(coords.length / 2) || i === coords.length - 1).map((c, idx) => (
          <Text key={idx} style={{ color: colors.mutedText, fontSize: 11, fontFamily: fontFamilies.mono }}>{c.label}</Text>
        ))}
      </View>
      {active && (
        <Text style={{ color: colors.accent, fontSize: 12, fontFamily: fontFamilies.mono }}>
          {active.label}: {active.value ?? '—'}{unit}
        </Text>
      )}
    </View>
  )
}

export function RadarChart({
  axes,
  max = 10,
  size = 180,
}: {
  axes: Array<{ label: string; value: number }>
  max?: number
  size?: number
}) {
  const { colors } = usePalette()
  if (axes.length < 3) return null
  const cx = size / 2
  const cy = size / 2
  const r = size * 0.34
  const step = (2 * Math.PI) / axes.length

  const pointAt = (idx: number, ratio: number) => {
    const angle = idx * step - Math.PI / 2
    return `${cx + r * ratio * Math.cos(angle)},${cy + r * ratio * Math.sin(angle)}`
  }

  const dataPoints = axes.map((a, i) => pointAt(i, Math.min(1, Math.max(0.08, a.value / max)))).join(' ')

  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <Svg width={size} height={size}>
        {[0.33, 0.66, 1].map((ring) => (
          <Polygon
            key={ring}
            points={axes.map((_, i) => pointAt(i, ring)).join(' ')}
            stroke={colors.borderSubtle}
            strokeWidth="1"
            fill="none"
          />
        ))}
        {axes.map((_, i) => {
          const [x, y] = pointAt(i, 1).split(',')
          return <Line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={colors.borderSubtle} strokeWidth="1" />
        })}
        <Polygon
          points={dataPoints}
          fill={colors.glowColor}
          stroke={colors.accent}
          strokeWidth="2"
        />
      </Svg>
    </View>
  )
}

export function NoiseBanner({ detected, recommendation, wastePercentage }: { detected?: boolean; recommendation?: string; wastePercentage?: number }) {
  if (!detected) return null
  return (
    <Card title="Noise Alert" variant="featured">
      <Badge label={wastePercentage !== undefined ? `${Math.round(wastePercentage)}% Low-Value Time` : 'High Noise Detected'} tone="warn" />
      <Copy>{recommendation || 'High proportion of low-value or Maintain/Waste time detected. Protect a Deep Work block next.'}</Copy>
    </Card>
  )
}

export function TrendChart({
  points,
  maximum,
  unit = '',
  onSelect,
}: {
  points: { label: string; value: number | null; meta?: string }[]
  maximum?: number
  unit?: string
  onSelect?: (index: number) => void
}) {
  const { colors } = usePalette()
  const [selected, setSelected] = useState<number | null>(null)
  const populated = points.filter((point) => point.value !== null)
  if (!populated.length) return <Copy muted>No data for this period.</Copy>
  const max = Math.max(1, maximum ?? Math.max(...populated.map((point) => point.value ?? 0)))
  const active = selected !== null ? points[selected] : null
  return (
    <View style={{ gap: 8 }}>
      <View
        accessible
        accessibilityLabel={points.map((point) => `${point.label}: ${point.value ?? 'no data'}${unit}`).join(', ')}
        style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 94, paddingTop: 6 }}
      >
        {points.map((point, index) => {
          const isSelected = selected === index
          const pct = Math.min(100, Math.max(6, ((point.value ?? 0) / max) * 100))
          return (
            <Pressable
              key={index}
              accessibilityRole="button"
              accessibilityLabel={`${point.label} ${point.value ?? 'no data'}${unit}`}
              onPress={() => { setSelected(index); onSelect?.(index) }}
              style={{ flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center' }}
            >
              <LinearGradient
                colors={isSelected ? colors.buttonGradient : [colors.accent, colors.blueAccent]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={{
                  width: '100%',
                  borderRadius: 8,
                  height: `${pct}%`,
                  opacity: point.value === null ? 0.22 : isSelected ? 1 : 0.82,
                }}
              />
            </Pressable>
          )
        })}
      </View>
      <View style={styles.rowBetween}>
        <Text style={{ color: colors.mutedText, fontSize: 11, fontFamily: fontFamilies.mono }}>{points[0]?.label}</Text>
        {points.length > 2 && <Text style={{ color: colors.mutedText, fontSize: 11, fontFamily: fontFamilies.mono }}>{points[Math.floor(points.length / 2)]?.label}</Text>}
        <Text style={{ color: colors.mutedText, fontSize: 11, fontFamily: fontFamilies.mono }}>{points[points.length - 1]?.label}</Text>
      </View>
      {active && (
        <Text style={{ color: colors.accent, fontSize: 13, fontFamily: fontFamilies.mono }}>
          {active.label}: {active.value === null ? 'No data' : `${active.value}${unit}`}{active.meta ? ` · ${active.meta}` : ''}
        </Text>
      )}
    </View>
  )
}

export function BreakdownRow({ label, value, total, hint }: { label: string; value: number; total: number; hint?: string }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <View style={{ gap: 5 }}>
      <View style={styles.rowBetween}>
        <Copy>{label}</Copy>
        <Copy mono muted>{hint ?? `${pct}%`}</Copy>
      </View>
      <ProgressBar value={pct} />
    </View>
  )
}

export function ModalSheet({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <Screen title={title} topSafe ambient="minimal">
        <SecondaryButton label="Close" compact onPress={onClose} />
        {children}
      </Screen>
    </Modal>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrollWrap: { flexGrow: 1 },
  body: { width: '100%', maxWidth: 820, alignSelf: 'center', paddingTop: 14, paddingBottom: 40, gap: 16 },
  logo: { width: 200, height: 48, alignSelf: 'center', marginVertical: 8 },
  logoCompact: { width: 120, height: 30 },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heading: { gap: 4, marginBottom: 4 },
  title: { fontSize: 27, fontFamily: fontFamilies.extrabold, letterSpacing: -0.6 },
  subtitle: { fontSize: 14, lineHeight: 20, fontFamily: fontFamilies.medium },
  text: { fontSize: 14.5, lineHeight: 21 },
  glassBase: { borderWidth: 1 },
  cardPad: { padding: spacing.cardPad, gap: 12 },
  cardTitle: { fontSize: 17, fontFamily: fontFamilies.bold, flexShrink: 1 },
  field: { gap: 6 },
  fieldLabel: { fontSize: 13, fontFamily: fontFamilies.semibold },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderRadius: radii.input, borderWidth: 1, paddingHorizontal: 12, gap: 10 },
  inputIcon: { justifyContent: 'center', alignItems: 'center', minWidth: 22 },
  inputInner: { flex: 1, fontSize: 15.5, fontFamily: fontFamilies.medium, paddingVertical: 12 },
  buttonBase: { borderRadius: radii.button, minHeight: spacing.buttonHeight, paddingHorizontal: 20, justifyContent: 'center', alignItems: 'center' },
  buttonCompact: { minHeight: spacing.minTouch, paddingHorizontal: 14, paddingVertical: 8 },
  buttonInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  buttonLabel: { fontSize: 15, fontFamily: fontFamilies.bold, textAlign: 'center' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  track: { height: 8, borderRadius: 999, borderWidth: 1, overflow: 'hidden' },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statTile: { padding: 14, gap: 6, minWidth: 140 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
})
