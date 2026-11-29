import { requireDevToken } from '@/src/server/dev-guard'
import { handle, json } from '@/src/server/http'
import { extractJson, llmFromEnv, LlmNotConfiguredError, type ToolSpec } from '@/src/server/agent/llm'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const PING_TOOL: ToolSpec = {
  name: 'report_ok',
  description: 'Call this to confirm you can use tools.',
  parameters: { type: 'object', properties: { ok: { type: 'boolean' } }, required: ['ok'] },
}

// GET /api/dev/llm-check — is the AI provider in .env reachable, and can it return JSON and
// call a tool? Two tiny requests; no customer data is sent. Dev token required.
export const GET = handle(async (req: Request) => {
  requireDevToken(req)
  let llm
  try {
    llm = llmFromEnv()
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'not configured'
    return json({ configured: false, message: e instanceof LlmNotConfiguredError ? msg : `Setup error: ${msg}` })
  }
  const out: Record<string, unknown> = { configured: true, provider: llm.provider, model: llm.model }

  const t0 = Date.now()
  try {
    const r = await llm.chat('Reply with JSON only.', [{ role: 'user', text: 'Return {"ok": true, "word": "namaste"}' }])
    out.json_ms = Date.now() - t0
    out.json_ok = extractJson(r.text)?.ok === true
    if (!out.json_ok) out.json_reply = (r.text ?? '').slice(0, 120)
  } catch (e) {
    out.json_ms = Date.now() - t0
    out.json_ok = false
    out.json_error = e instanceof Error ? e.message.slice(0, 200) : 'error'
  }

  const t1 = Date.now()
  try {
    const r = await llm.chat('You must call the report_ok tool.', [{ role: 'user', text: 'Confirm by calling report_ok with ok=true.' }], [PING_TOOL])
    out.tool_ms = Date.now() - t1
    out.tool_ok = r.calls.some((c) => c.name === 'report_ok')
  } catch (e) {
    out.tool_ms = Date.now() - t1
    out.tool_ok = false
    out.tool_error = e instanceof Error ? e.message.slice(0, 200) : 'error'
  }
  out.verdict =
    out.json_ok && out.tool_ok
      ? 'Ready: use AGENT_MODE=single or loop.'
      : out.json_ok
        ? 'JSON works, tool calls do not: use AGENT_MODE=single.'
        : 'The provider did not answer correctly: check the key, model name and provider.'
  return json(out)
})
