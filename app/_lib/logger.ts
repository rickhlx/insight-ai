import type { LoggerOptions } from 'pino'
import type { NodeOptions } from '@highlight-run/node'

import 'pino-pretty'
import '@highlight-run/pino'

export const highlightConfig = {
  projectID: process.env.NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID,
  serviceName: 'insight-ai-backend',
} as NodeOptions

const pinoConfig = {
  level: 'debug',
  transport: {
    targets: [
      {
        target: 'pino-pretty',
        level: 'debug',
      },
      {
        target: '@highlight-run/pino',
        options: highlightConfig,
        level: 'debug',
      },
    ],
  },
} as LoggerOptions

if (process.env.NEXT_RUNTIME === 'nodejs') {
  const { H } = require('@highlight-run/node')
  H.init(highlightConfig)
}

const logger = require('pino')(pinoConfig)
export default logger
