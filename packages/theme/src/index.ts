export const theme = {
  light: { background: '#edf6ff', panel: '#ffffff', input: '#eef5fd', border: '#b9cfe7', text: '#0c2145', muted: '#425b76', accent: '#1451b8', glow: '#b3e5ff', action: '#1456ad', actionText: '#ffffff', danger: '#a51e44' },
  dark: { background: '#061220', panel: '#11243c', input: '#0a192d', border: '#345574', text: '#f3f8ff', muted: '#b5c9e2', accent: '#7ce9ff', glow: '#165077', action: '#62e5fb', actionText: '#061220', danger: '#ffa1b3' },
} as const

export type ThemeName = keyof typeof theme
export const panelRadius = 19
