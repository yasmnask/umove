import { Analytics } from '@vercel/analytics/next'
import { Geist, Plus_Jakarta_Sans } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' })

export const metadata: Metadata = {
  title: 'U-MOVE — Pahami prioritas usaha Anda',
  description: 'Petakan kondisi UMKM pada tujuh dimensi dan temukan langkah berikutnya yang tepat.',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#edf3fa',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className="bg-background" data-scroll-behavior="smooth">
      <body className={`${geist.variable} ${jakarta.variable} antialiased`}>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
