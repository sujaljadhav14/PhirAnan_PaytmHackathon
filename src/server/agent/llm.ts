import 'server-only'
import { config } from '@/src/config'

// One small adapter for the LLM provider named in env (LLM_PROVIDER, LLM_MODEL,
// LLM_API_KEY, LLM_BASE_URL). Plain fetch against two REST shapes:
//   - OpenAI-compatible chat completions (openai, groq, gemini, or any LLM_BASE_URL)
//   - Anthropic Messages API
// Keys are never logged. Every call has a timeout (agent.llm_timeout_s).

export interface ToolSpec {
  name: string
  description: string
  parameters: Record<string, unknown> // JSON Schema
}

export interface ToolCall {
  id: string
  name: string
  args: Record<string, unknown>
}

export type NeutralMessage =
  | { role: 'user'; text: string }
  | { role: 'assistant'; text?: string; calls?: ToolCall[] }
  | { role: 'tool_results'; results: { id: string; name: string; content: string }[] }

export interface LlmTurn {
  text: string | null
  calls: ToolCall[]
}

export interface LlmClient {
  provider: string
  model: string
  chat(system: string, messages: NeutralMessage[], tools?: ToolSpec[]): Promise<LlmTurn>
}

export class LlmNotConfiguredError extends Error { }

const DEFAULT_BASE: Record<string, string> = {
  openai: 'https://api.openai.com/v1',
  groq: 'https://api.groq.com/openai/v1',
  gemini: 'https://generativelanguage.googleapis.com/v1beta/openai',
}

function timeout() {
  return AbortSignal.timeout(config.agent.llmTimeoutS * 1000)
}

async function postJson(url: string, headers: Record<string, string>, body: unknown): Promise<Record<string, unknown>> {
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal: timeout(), cache: 'no-store' })
  const text = await res.text()
  if (!res.ok) throw new Error(`LLM HTTP ${res.status}: ${text.slice(0, 200)}`)
  return JSON.parse(text) as Record<string, unknown>
}

function openAiCompatible(provider: string, model: string, key: string, baseUrl: string): LlmClient {
  return {
    provider,
    model,
    async chat(system, messages, tools) {
      const msgs: Record<string, unknown>[] = [{ role: 'system', content: system }]
      for (const m of messages) {
        if (m.role === 'user') msgs.push({ role: 'user', content: m.text })
        else if (m.role === 'assistant')
          msgs.push({
            role: 'assistant',
            content: m.text ?? null,
            ...(m.calls?.length ? { tool_calls: m.calls.map((c) => ({ id: c.id, type: 'function', function: { name: c.name, arguments: JSON.stringify(c.args) } })) } : {}),
          })
        else for (const r of m.results) msgs.push({ role: 'tool', tool_call_id: r.id, content: r.content })
      }
      const body: Record<string, unknown> = { model, messages: msgs, temperature: config.agent.llmTemperature, max_tokens: config.agent.llmMaxOutputTokens }
      if (tools?.length) {
        body.tools = tools.map((t) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.parameters } }))
        body.tool_choice = 'auto'
      }
      const data = await postJson(`${baseUrl.replace(/\/+$/, '')}/chat/completions`, { authorization: `Bearer ${key}` }, body)
      const msg = ((data.choices as { message?: Record<string, unknown> }[] | undefined)?.[0]?.message ?? {}) as {
        content?: string | null
        tool_calls?: { id: string; function: { name: string; arguments: string } }[]
      }
      return {
        text: msg.content ?? null,
        calls: (msg.tool_calls ?? []).map((c) => ({ id: c.id, name: c.function.name, args: safeParse(c.function.arguments) })),
      }
    },
  }
}

function anthropic(model: string, key: string, baseUrl: string): LlmClient {
  return {
    provider: 'anthropic',
    model,
    async chat(system, messages, tools) {
      const msgs: Record<string, unknown>[] = []
      for (const m of messages) {
        if (m.role === 'user') msgs.push({ role: 'user', content: m.text })
        else if (m.role === 'assistant')
          msgs.push({
            role: 'assistant',
            content: [
              ...(m.text ? [{ type: 'text', text: m.text }] : []),
              ...(m.calls ?? []).map((c) => ({ type: 'tool_use', id: c.id, name: c.name, input: c.args })),
            ],
          })
        else msgs.push({ role: 'user', content: m.results.map((r) => ({ type: 'tool_result', tool_use_id: r.id, content: r.content })) })
      }
      const body: Record<string, unknown> = { model, system, messages: msgs, max_tokens: config.agent.llmMaxOutputTokens, temperature: config.agent.llmTemperature }
      if (tools?.length) body.tools = tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.parameters }))
      const data = await postJson(`${baseUrl.replace(/\/+$/, '')}/v1/messages`, { 'x-api-key': key, 'anthropic-version': '2023-06-01' }, body)
      const blocks = (data.content as { type: string; text?: string; id?: string; name?: string; input?: Record<string, unknown> }[] | undefined) ?? []
      return {
        text: blocks.filter((b) => b.type === 'text').map((b) => b.text).join('\n') || null,
        calls: blocks.filter((b) => b.type === 'tool_use').map((b) => ({ id: b.id ?? '', name: b.name ?? '', args: b.input ?? {} })),
      }
    },
  }
}

function safeParse(s: string): Record<string, unknown> {
  try {
    return JSON.parse(s) as Record<string, unknown>
  } catch {
    return {}
  }
}

/** Client from env, or LlmNotConfiguredError (the runner then falls back to rules). */
export function llmFromEnv(): LlmClient {
  const provider = (process.env.LLM_PROVIDER || 'none').toLowerCase()
  const model = process.env.LLM_MODEL || ''
  const key = process.env.LLM_API_KEY || ''
  const base = process.env.LLM_BASE_URL || ''
  if (provider === 'none' || !model || !key) throw new LlmNotConfiguredError('No LLM configured (LLM_PROVIDER, LLM_MODEL, LLM_API_KEY)')
  if (provider === 'anthropic') return anthropic(model, key, base || 'https://api.anthropic.com')
  const url = base || DEFAULT_BASE[provider]
  if (!url) throw new LlmNotConfiguredError(`Unknown LLM_PROVIDER "${provider}" and no LLM_BASE_URL`)
  return openAiCompatible(provider, model, key, url)
}

/** First JSON object in a model reply (models sometimes wrap JSON in prose or fences). */
export function extractJson(text: string | null): Record<string, unknown> | null {
  if (!text) return null
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) return null
  try {
    return JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>
  } catch {
    return null
  }
}
