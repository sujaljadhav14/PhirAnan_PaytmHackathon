import 'server-only'

// Environment variables (see .env.example). Read lazily so the app builds and the
// UI runs with no database or key configured (CLAUDE.md rule 3).
export const env = {
  get ENV(): string {
    return process.env.ENV ?? 'dev'
  },
  get DATABASE_URL(): string | undefined {
    return process.env.DATABASE_URL || undefined
  },
  get DEV_TOKEN(): string | undefined {
    return process.env.DEV_TOKEN || undefined
  },
  get PUBLIC_BASE_URL(): string | undefined {
    return process.env.PUBLIC_BASE_URL?.replace(/\/+$/, '') || undefined
  },
  get AGENT_MODE(): string {
    return process.env.AGENT_MODE || 'rules'
  },
  get LLM_PROVIDER(): string {
    return process.env.LLM_PROVIDER || 'none'
  },
}
