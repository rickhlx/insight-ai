import { EdgeHighlight } from '@highlight-run/next/server'
import { env } from './config'

export const withEdgeHighlight = EdgeHighlight(env)
