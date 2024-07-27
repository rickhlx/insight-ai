import { AppRouterHighlight, HighlightEnv } from '@highlight-run/next/server'
import { EdgeHighlight } from '@highlight-run/next/server'

const env: HighlightEnv = {
  projectID: process.env.NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID!,
  serviceName: 'insight-ai-backend',
}

export const withAppRouterHighlight = AppRouterHighlight(env)

export const withEdgeHighlight = EdgeHighlight({
  projectID: process.env.NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID!,
  serviceName: 'insight-ai-backend',
})
