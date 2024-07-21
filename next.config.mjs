import { withHighlightConfig } from '@highlight-run/next/config'

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: [
      'pino',
      'pino-pretty',
      '@highlight-run/pino',
    ],
  },
}

export default withHighlightConfig(nextConfig)
