import { HighlightEnv } from '@highlight-run/next/server'

export const env: HighlightEnv = {
  projectID: process.env.NEXT_PUBLIC_HIGHLIGHT_PROJECT_ID!,
  serviceName: 'insight-ai-backend',
}
