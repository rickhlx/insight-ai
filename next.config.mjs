import { setupDevPlatform } from '@cloudflare/next-on-pages/next-dev'
import { withHighlightConfig } from '@highlight-run/next/config'

if (process.env.NODE_ENV === 'development') {
  await setupDevPlatform()
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    instrumentationHook: true,
  },
  webpack(config, options) {
    if (options.isServer) {
      config.ignoreWarnings = [{ module: /highlight-(run\/)?node/ }]
    }

    return config
  },
}

export default withHighlightConfig(nextConfig)
