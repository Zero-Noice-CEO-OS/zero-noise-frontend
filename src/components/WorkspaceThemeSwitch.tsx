'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'

export default function WorkspaceThemeSwitch() {
  const { theme, toggle } = useTheme()
  return (
    <button type="button" className="zn-workspace-theme" onClick={toggle} role="switch"
      aria-label="Dark theme" aria-checked={theme === 'dark'}
      title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
      <Sun size={16} aria-hidden="true" /><Moon size={16} aria-hidden="true" />
    </button>
  )
}
