import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { HighlightInit } from '@highlight-run/next/client'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Insight AI',
  description: 'Aquire wisdom and knowledge.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      <HighlightInit
        excludedHostnames={['localhost']}
        projectId={process.env.NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID}
        serviceName='insight-ai-frontend'
        tracingOrigins
        networkRecording={{
          enabled: true,
          recordHeadersAndBody: true,
        }}
      />
      <html className='h-full bg-white' lang='en'>
        <body className={inter.className + 'h-full'}>{children}</body>
      </html>
    </>
  )
}
