import type { Metadata, Viewport } from 'next'
import { theme } from '@zero-noise/theme'
import { ThemeProvider } from '@/context/ThemeContext'
import { AuthProvider } from '@/context/AuthContext'
import { RouteGuard } from '@/components/RouteGuard'
import './globals.css'
import './executive-calm.css'
import './responsive.css'
import './mobile-app.css'

export const metadata: Metadata = {
  title: 'Zero Noise CEO OS',
  description: 'Your personal operating system for focus, growth, and execution.',
  manifest: `${process.env.NEXT_PUBLIC_SITE_BASE_PATH ?? ''}/manifest.webmanifest`,
  appleWebApp: { capable: true, title: 'ZERO NOISE', statusBarStyle: 'default' },
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: [
  { media: '(prefers-color-scheme: light)', color: theme.light.background },
  { media: '(prefers-color-scheme: dark)', color: theme.dark.background },
] }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-white dark:bg-bg-dark text-text-primary dark:text-gray-100 antialiased font-sans">
        <ThemeProvider>
          <AuthProvider>
            <RouteGuard>
              {children}
            </RouteGuard>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
