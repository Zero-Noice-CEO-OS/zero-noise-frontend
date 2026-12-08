'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'

export default function ThemeSwitch() {
  const { theme, toggle } = useTheme()
  return (
    <button type="button" role="switch" aria-checked={theme === 'dark'} aria-label="Dark theme"
      title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggle}
      className="zn-theme-switch">
      <span className="zn-theme-thumb" aria-hidden="true">
        <Sun className="zn-theme-sun" size={17} strokeWidth={1.9} />
        <Moon className="zn-theme-moon" size={17} strokeWidth={1.9} />
      </span>
    </button>
  )
}
