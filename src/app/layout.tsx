import type { Metadata, Viewport } from 'next'
import { ThemeProvider } from '@/context/ThemeContext'
import { AuthProvider } from '@/context/AuthContext'
import { RouteGuard } from '@/components/RouteGuard'
import './globals.css'
import './executive-calm.css'
import './responsive.css'

export const metadata: Metadata = {
  title: 'Zero Noise CEO OS',
  description: 'Your personal operating system for focus, growth, and execution.',
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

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
