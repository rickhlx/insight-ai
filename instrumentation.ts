// instrumentation.ts or src/instrumentation.ts
import type { NodeOptions } from '@highlight-run/node'

export const highlightConfig = {
  projectID: process.env.NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID,
  serviceName: 'insight-ai-backend',
} as NodeOptions

export async function register() {
  const { registerHighlight } = await import('@highlight-run/next/server')
  registerHighlight(highlightConfig)
}
