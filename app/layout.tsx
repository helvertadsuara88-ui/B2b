import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'B2B Connect - The Business Social Marketplace',
    template: '%s | B2B Connect',
  },
  description:
    'The premier B2B social marketplace where businesses connect, promote products, and grow together. Live selling, direct messaging, and a thriving community of business owners.',
  keywords: ['B2B', 'marketplace', 'business', 'social media', 'wholesale', 'products', 'live selling'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'B2B Connect',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
