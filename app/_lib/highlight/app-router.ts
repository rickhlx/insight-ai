import { AppRouterHighlight } from '@highlight-run/next/server'
import { env } from './config'

export const withAppRouterHighlight = AppRouterHighlight(env)
