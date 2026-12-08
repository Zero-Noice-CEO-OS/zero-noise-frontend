export type ThemeMode = 'dark' | 'light'
export type ThemePreference = ThemeMode | 'system'

export interface MobilePalette {
  mode: ThemeMode
  background: string
  backgroundSecondary: string
  surface: string
  surfaceTranslucent: string
  elevatedSurface: string
  insetSurface: string
  text: string
  secondaryText: string
  mutedText: string
  accent: string
  blueAccent: string
  border: string
  borderSubtle: string
  success: string
  warning: string
  error: string
  disabledSurface: string
  disabledText: string
  buttonGradient: readonly [string, string]
  ambientGradient: readonly [string, string, string]
  actionText: string
  glowColor: string
  // Backward-compatible aliases used by existing components
  panel: string
  input: string
  muted: string
  action: string
  danger: string
  glow: string
}

export const mobileTokens: Record<ThemeMode, MobilePalette> = {
  dark: {
    mode: 'dark',
    background: '#04121F',
    backgroundSecondary: '#081C2C',
    surface: '#10283B',
    surfaceTranslucent: 'rgba(16, 40, 59, 0.78)',
    elevatedSurface: '#163249',
    insetSurface: 'rgba(8, 28, 44, 0.85)',
    text: '#F5FAFF',
    secondaryText: '#B1C8D7',
    mutedText: '#7898AA',
    accent: '#10E4F0',
    blueAccent: '#087DEB',
    border: '#2B5267',
    borderSubtle: 'rgba(43, 82, 103, 0.6)',
    success: '#3CDDAA',
    warning: '#F2B35D',
    error: '#F07882',
    disabledSurface: '#203746',
    disabledText: '#7792A2',
    buttonGradient: ['#10E4F0', '#087DEB'],
    ambientGradient: ['#04121F', '#09273B', '#04121F'],
    actionText: '#04121F',
    glowColor: 'rgba(16, 228, 240, 0.25)',
    panel: 'rgba(16, 40, 59, 0.82)',
    input: 'rgba(8, 28, 44, 0.88)',
    muted: '#B1C8D7',
    action: '#10E4F0',
    danger: '#F07882',
    glow: 'rgba(16, 228, 240, 0.22)',
  },
  light: {
    mode: 'light',
    background: '#F3F8FE',
    backgroundSecondary: '#EAF3FD',
    surface: '#FFFFFF',
    surfaceTranslucent: 'rgba(255, 255, 255, 0.86)',
    elevatedSurface: '#F7FBFF',
    insetSurface: 'rgba(234, 243, 253, 0.88)',
    text: '#102943',
    secondaryText: '#526B83',
    mutedText: '#72889C',
    accent: '#008DAD',
    blueAccent: '#0865CB',
    border: '#CDDFED',
    borderSubtle: 'rgba(205, 223, 237, 0.78)',
    success: '#158968',
    warning: '#A66B21',
    error: '#C34A59',
    disabledSurface: '#E4EDF5',
    disabledText: '#8295A6',
    buttonGradient: ['#00B8C8', '#0865CB'],
    ambientGradient: ['#F8FBFF', '#DCEEFF', '#F3F8FE'],
    actionText: '#FFFFFF',
    glowColor: 'rgba(0, 184, 200, 0.20)',
    panel: 'rgba(255, 255, 255, 0.88)',
    input: 'rgba(247, 251, 255, 0.94)',
    muted: '#526B83',
    action: '#0865CB',
    danger: '#C34A59',
    glow: 'rgba(0, 184, 200, 0.16)',
  },
}

export const radii = {
  kpi: 16,
  card: 20,
  featured: 24,
  input: 14,
  button: 999,
  sheet: 26,
  popover: 18,
  row: 16,
  bubble: 18,
} as const

export const spacing = {
  screenX: 20,
  screenXSmall: 16,
  sectionGap: 24,
  cardGap: 14,
  cardPad: 18,
  inputHeight: 54,
  buttonHeight: 54,
  minTouch: 44,
} as const

export const fontFamilies = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
  mono: 'IBMPlexMono_600SemiBold',
  monoBold: 'IBMPlexMono_700Bold',
} as const
