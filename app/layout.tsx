import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { HighlightInit } from '@highlight-run/next/client'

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
        excludedHostnames={['localhost', '127.0.0.1']}
        projectId={process.env.NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID}
        serviceName='insight-ai-frontend'
        tracingOrigins
        networkRecording={{
          enabled: true,
          recordHeadersAndBody: true,
        }}
      />
      <html className='bg-white' lang='en'>
        <body className={inter.className + 'h-full'}>{children}</body>
      </html>
    </>
  )
}
