import type { Metadata, Viewport } from 'next'
import { Source_Serif_4, Public_Sans } from 'next/font/google'
import { PWAInstallPrompt } from '@/components/pwa-install-prompt'
import AnalyticsTracker from '@/components/AnalyticsTracker'
import './globals.css'

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-source-serif',
  display: 'swap',
})

const publicSans = Public_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-public-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'ATS Maker - Free ATS Resume & Cover Letter Builder',
  description: 'Create professional ATS-friendly resumes and cover letters with live paper preview, ATS scoring, and browser-local PDF or Word DOCX export.',
  manifest: '/apps/atsmaker/manifest.json',
  icons: {
    icon: [
      { url: '/apps/atsmaker/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/apps/atsmaker/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apps/atsmaker/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'default',
    'apple-mobile-web-app-title': 'ATS Maker',
    'application-name': 'ATS Maker',
    'msapplication-TileColor': '#16181D',
    'msapplication-config': '/apps/atsmaker/browserconfig.xml',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#16181D',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${sourceSerif.variable} ${publicSans.variable}`}>
      <body className="font-sans antialiased bg-white text-[#14171F]">
        <div className="min-h-screen bg-white">
          {children}
          <PWAInstallPrompt />
          <AnalyticsTracker />
        </div>
      </body>
    </html>
  )
}
