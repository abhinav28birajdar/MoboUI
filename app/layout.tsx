import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import { Toaster } from 'sonner'
import './globals.css'
import { GlobalExperience } from '@/components/layout/GlobalExperience'
import { LocalPreferences } from '@/components/local/LocalPreferences'
import { PwaRegistration } from '@/components/layout/PwaRegistration'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' })

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://moboui.dev'),
  manifest: '/manifest.webmanifest',
  title: 'MOBOUI — Modern Mobile UI Component Library',
  description: '50+ production-ready components for Flutter, React Native, and Expo. Copy, paste, and ship faster.',
  authors: [{ name: 'Abhinav Birajdar' }],
  keywords: ['mobile ui', 'flutter components', 'react native components', 'expo', 'mobile design system'],
  icons: {
    icon: [
      { url: '/ICONAPP.png', type: 'image/png' },
    ],
    shortcut: '/ICONAPP.png',
    apple: '/ICONAPP.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/ICONAPP.png" type="image/png" />
        <link rel="apple-touch-icon" href="/ICONAPP.png" />
      </head>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased min-h-screen bg-[var(--color-bg-dark)] text-[var(--color-text-primary)] transition-colors duration-150`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <a href="#main-content" className="sr-only fixed left-4 top-4 z-[100] rounded-lg bg-fuchsia-600 p-3 text-white focus:not-sr-only">Skip to content</a>
          <GlobalExperience>{children}</GlobalExperience>
          <PwaRegistration />
          <LocalPreferences />
          <Toaster position="bottom-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  )
}
