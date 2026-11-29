import 'server-only'
import { and, desc, eq, gte } from 'drizzle-orm'
import { config } from '@/src/config'
import type { Db } from '../db/client'
import { agentRuns, consents, customers, nudges, shops } from '../db/schema'
import { distanceM } from '../services/geo'
import { localDate } from '../services/time'
import { customerHistory, type ShopRow } from './tools'
import { applyGuardrails, gatherContext, rulesPlan, type AgentContext, type DraftProposal, type FinalProposal } from './plan'
import { extractJson, llmFromEnv, LlmNotConfiguredError, type LlmClient, type NeutralMessage, type ToolSpec } from './llm'

export type AgentMode = 'loop' | 'single' | 'rules'

export interface TraceStep {
  step: number
  type: 'tool' | 'llm' | 'guardrail' | 'fallback'
  name: string
  summary: string
}

class Trace {
  steps: TraceStep[] = []
  add(type: TraceStep['type'], name: string, summary: string) {
    this.steps.push({ step: this.steps.length + 1, type, name, summary })
  }
}

// ---------- Prompt (docs/AGENT.md §7) ----------

function systemPrompt(ctx: AgentContext, n: number): string {
  return [
    `You help the owner of ${ctx.shop.name} (${ctx.shop.category}) bring customers back.`,
    `You may only use data returned by tools. Propose at most ${n} messages, each for a different customer from list_candidates.`,
    `For each, give kind (winback | slow_hour | neighbour | special), message_text in the customer's language (en = English, hi = Roman Hindi, mr = Roman Marathi; short, warm, one reason), message_lang, english_gloss, and used_facts listing the exact facts you relied on (fact names: last_visit_days, visits, rain, special, reward, distance_m).`,
    `For a neighbour message set neighbour_shop_id from neighbour_shops and prefer complementary shops.`,
    `No discounts or prices that are not in the shop's reward or today's special. No links, phone numbers or emoji: code adds the shop link and a stop link. Do not invent prices, offers, names or numbers. State only facts that a tool returned (visits, days since the last visit, the quiet window, rain, today's special, the reward, a neighbour's name, distance and reward): no products, menu items, new flavours, events or news unless they are in todays_special. Mention rain only if get_weather says rain_mention_allowed is true. Mention the shop's reward only for a customer whose stamps_to_reward is 1; never promise a reward to anyone else.`,
    `If there is nothing good to send, return an empty plan.`,
    `Output JSON only: {"proposals":[{"customer_id":1,"kind":"winback","neighbour_shop_id":null,"message_text":"...","message_lang":"hi","english_gloss":"...","used_facts":[{"fact":"last_visit_days","value":11}]}]}`,
  ].join('\n')
}

function contextBlob(ctx: AgentContext) {
  return {
    shop: { name: ctx.shop.name, category: ctx.shop.category, reward_text: ctx.shop.rewardText, reward_after: ctx.shop.rewardAfter },
    list_candidates: ctx.candidates,
    get_slow_hours: ctx.slow,
    get_weather: ctx.weather,
    neighbour_shops: ctx.neighbours.map(({ link: _link, code: _code, ...n }) => n),
    todays_special: ctx.special,
    recent_nudges: { opened: ctx.recent.opened, came_back: ctx.recent.came_back, enough_history: ctx.recent.enough_history },
  }
}

function toDrafts(json: Record<string, unknown> | null): DraftProposal[] | null {
  if (!json || !Array.isArray(json.proposals)) return null
  return json.proposals as DraftProposal[]
}

// ---------- Modes ----------

/** single: code gathers the tool data, ONE LLM call returns JSON. Invalid output twice → error. */
async function singleMode(llm: LlmClient, ctx: AgentContext, n: number, trace: Trace): Promise<DraftProposal[]> {
  const user = `Tool results (gathered by code):\n${JSON.stringify(contextBlob(ctx))}`
  for (let attempt = 1; attempt <= 2; attempt++) {
    const t0 = Date.now()
    const turn = await llm.chat(systemPrompt(ctx, n), [{ role: 'user', text: user }], undefined, { json: true })
    const drafts = toDrafts(extractJson(turn.text))
    if (drafts) {
      trace.add('llm', 'draft', `${llm.provider}/${llm.model} drafted ${drafts.length} message${drafts.length === 1 ? '' : 's'} in ${Date.now() - t0} ms`)
      return drafts
    }
    trace.add('llm', 'draft', `Reply was not valid JSON (attempt ${attempt})`)
  }
  throw new Error('invalid LLM output twice')
}

const LOOP_TOOLS: ToolSpec[] = [
  { name: 'list_candidates', description: 'Customers already cleared by code for consent and cooldown.', parameters: { type: 'object', properties: {} } },
  {
    name: 'get_customer_history',
    description: 'Last 10 visit dates at this shop for one candidate.',
    parameters: { type: 'object', properties: { customer_id: { type: 'integer' } }, required: ['customer_id'] },
  },
  { name: 'get_slow_hours', description: 'Quietest window and visits by hour, last 28 days.', parameters: { type: 'object', properties: {} } },
  { name: 'get_weather', description: 'Rain window for the lane, or available:false.', parameters: { type: 'object', properties: {} } },
  { name: 'neighbour_shops', description: 'Opted-in shops nearby, with complementary flag and reward.', parameters: { type: 'object', properties: {} } },
  { name: 'todays_special', description: "The merchant's one-liner for today, or null.", parameters: { type: 'object', properties: {} } },
  { name: 'recent_nudges', description: 'Outcomes of recent messages at this shop.', parameters: { type: 'object', properties: {} } },
  {
    name: 'submit_plan',
    description: 'Submit the final plan. Call once, last.',
    parameters: {
      type: 'object',
      properties: {
        proposals: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              customer_id: { type: 'integer' },
              kind: { type: 'string', enum: ['winback', 'slow_hour', 'neighbour', 'special'] },
              neighbour_shop_id: { type: ['integer', 'null'] },
              message_text: { type: 'string' },
              message_lang: { type: 'string', enum: ['en', 'hi', 'mr'] },
              english_gloss: { type: 'string' },
              used_facts: { type: 'array', items: { type: 'object', properties: { fact: { type: 'string' }, value: {} } } },
            },
            required: ['customer_id', 'kind', 'message_text', 'message_lang', 'english_gloss'],
          },
        },
      },
      required: ['proposals'],
    },
  },
]

/** loop: the LLM calls tools (max agent.max_tool_calls) and ends with submit_plan. */
async function loopMode(db: Db, llm: LlmClient, ctx: AgentContext, n: number, trace: Trace): Promise<DraftProposal[]> {
  const blob = contextBlob(ctx)
  const messages: NeutralMessage[] = [{ role: 'user', text: 'Make today’s plan. Use the tools (you may call several in one reply), then call submit_plan.' }]
  let calls = 0
  const t0 = Date.now()
  while (calls < config.agent.maxToolCalls) {
    const turn = await llm.chat(systemPrompt(ctx, n), messages, LOOP_TOOLS)
    if (!turn.calls.length) {
      const drafts = toDrafts(extractJson(turn.text))
      if (drafts) {
        trace.add('llm', 'submit_plan', `${llm.provider}/${llm.model} answered with ${drafts.length} messages (no submit_plan call) in ${Date.now() - t0} ms`)
        return drafts
      }
      throw new Error('LLM stopped without a plan')
    }
    messages.push({ role: 'assistant', text: turn.text ?? undefined, calls: turn.calls })
    const results: { id: string; name: string; content: string }[] = []
    for (const c of turn.calls) {
      calls++
      if (c.name === 'submit_plan') {
        const drafts = toDrafts(c.args as Record<string, unknown>)
        if (!drafts) throw new Error('submit_plan without proposals')
        trace.add('llm', 'submit_plan', `${llm.provider}/${llm.model} submitted ${drafts.length} messages after ${calls} tool calls, ${Date.now() - t0} ms`)
        return drafts
      }
      let out: unknown
      if (c.name === 'get_customer_history') {
        const id = Number(c.args.customer_id)
        out = ctx.candidates.some((x) => x.customer_id === id) ? await customerHistory(db, ctx.shop, id) : { error: 'not an allowed customer' }
      } else if (c.name in blob) {
        out = blob[c.name as keyof typeof blob]
      } else out = { error: `unknown tool ${c.name}` }
      trace.add('llm', c.name, `LLM called ${c.name}`)
      results.push({ id: c.id, name: c.name, content: JSON.stringify(out) })
    }
    messages.push({ role: 'tool_results', results })
  }
  throw new Error(`no plan after ${config.agent.maxToolCalls} tool calls`)
}

// ---------- Run ----------

export interface RunOptions {
  mode?: AgentMode
  baseUrl: string
  now?: Date
  llm?: LlmClient | null // tests inject a fake; null = no LLM
}

export async function runAgent(db: Db, shop: ShopRow, opts: RunOptions) {
  const now = opts.now ?? new Date()
  const requested: AgentMode = opts.mode ?? ((['loop', 'single', 'rules'].includes(process.env.AGENT_MODE ?? '') ? process.env.AGENT_MODE : 'rules') as AgentMode)
  const trace = new Trace()
  const startedAt = new Date()

  // A new run replaces today's unsent proposals (opened ones stay and count against the cap).
  const todayStart = new Date(`${localDate(now)}T00:00:00+05:30`)
  await db
    .update(nudges)
    .set({ status: 'superseded' })
    .where(and(eq(nudges.shopId, shop.id), eq(nudges.status, 'proposed'), gte(nudges.createdAt, todayStart)))

  const ctx = await gatherContext(db, shop, now, opts.baseUrl)
  trace.add('tool', 'get_slow_hours', ctx.slow.slowest_window ? `Quietest window: ${ctx.slow.slowest_window} (${ctx.slow.days} days, ${ctx.slow.n_visits} visits)` : `No slow window: ${ctx.slow.note} (${ctx.slow.n_visits} visit${ctx.slow.n_visits === 1 ? '' : 's'} in ${ctx.slow.days} days)`)
  trace.add('tool', 'list_candidates', `${ctx.consenting} customer${ctx.consenting === 1 ? '' : 's'} with consent; ${ctx.candidates.length} not messaged in the last ${config.agent.customerCooldownDays} days`)
  trace.add('tool', 'get_weather', !ctx.weather.available ? 'No weather data: messages will not mention rain' : ctx.weather.rain_window ? `Rain likely ${ctx.weather.rain_window} (${ctx.weather.max_precip_probability}%)${ctx.weather.rain_mention_allowed ? '' : `, not used for ${shop.category}`}` : `No rain expected (max ${ctx.weather.max_precip_probability}%)`)
  const comp = ctx.neighbours.filter((x) => x.complementary)
  trace.add('tool', 'neighbour_shops', comp.length ? `${comp[0].name}, ${comp[0].distance_m} m, complements ${shop.category}` : ctx.neighbours.length ? `${ctx.neighbours.length} shops nearby, none complementary` : 'No opted-in shops nearby')
  trace.add('tool', 'todays_special', ctx.special ? `Today: ${ctx.special}` : 'No special today')
  trace.add('tool', 'recent_nudges', ctx.recent.enough_history ? `${ctx.recent.came_back} of ${ctx.recent.opened} recent messages were followed by a visit` : `Too little history (${ctx.recent.opened} message${ctx.recent.opened === 1 ? '' : 's'} opened in ${config.agent.recentNudgeDays} days)`)

  const n = Math.min(config.agent.maxProposalsPerRun, ctx.remainingToday)
  let drafts: DraftProposal[] = []
  let usedMode: AgentMode = 'rules'
  let fallbackUsed = false
  let error: string | null = null
  let provider = 'none'
  let model = 'rules'

  if (n === 0) {
    trace.add('guardrail', 'daily_cap', `Daily cap reached (${config.agent.maxProposalsPerShopPerDay} messages a day). Nothing new to propose.`)
  } else if (ctx.candidates.length === 0) {
    trace.add('guardrail', 'candidates', 'No customer is eligible today (consent and the 7-day rule are checked in code).')
  } else {
    let llm: LlmClient | null = null
    if (requested !== 'rules') {
      try {
        llm = opts.llm === undefined ? llmFromEnv() : opts.llm
        if (!llm) throw new LlmNotConfiguredError('No LLM configured')
        provider = llm.provider
        model = llm.model
      } catch (e) {
        fallbackUsed = true
        error = e instanceof Error ? e.message : 'LLM unavailable'
        trace.add('fallback', 'llm', `${e instanceof LlmNotConfiguredError ? 'No AI provider is set up' : 'AI provider unavailable'}, so simple rules made this plan`)
      }
    }
    const order: AgentMode[] = llm ? (requested === 'loop' ? ['loop', 'single', 'rules'] : ['single', 'rules']) : ['rules']
    for (const m of order) {
      try {
        if (m === 'loop') drafts = await loopMode(db, llm!, ctx, n, trace)
        else if (m === 'single') drafts = await singleMode(llm!, ctx, n, trace)
        else {
          drafts = rulesPlan(ctx)
          trace.add('llm', 'rules', `Rules ranked ${ctx.candidates.length} customer${ctx.candidates.length === 1 ? '' : 's'} and filled ${drafts.length} template${drafts.length === 1 ? '' : 's'} (no AI)`)
        }
        usedMode = m
        break
      } catch (e) {
        fallbackUsed = true
        error = e instanceof Error ? e.message.slice(0, 200) : 'error'
        trace.add('fallback', m, `${m === 'loop' ? 'Tool loop' : 'AI step'} failed (${error.slice(0, 80)}); falling back`)
      }
    }
    if (usedMode === 'rules') {
      provider = 'none'
      model = 'rules'
    }
  }

  const report = applyGuardrails(ctx, drafts)
  const notes = [
    `${report.final.length} message${report.final.length === 1 ? '' : 's'} kept`,
    `${report.droppedNotAllowed} dropped: not an allowed customer`,
    report.droppedDuplicate ? `${report.droppedDuplicate} duplicate${report.droppedDuplicate === 1 ? '' : 's'} dropped` : null,
    report.droppedCap ? `${report.droppedCap} over the cap` : null,
    `${report.replaced.length} replaced by template${report.replaced.length ? ` (${report.replaced.map((r) => r.reason).join('; ')})` : ''}`,
  ].filter(Boolean)
  if (drafts.length || n > 0) trace.add('guardrail', 'guardrails', notes.join('; '))

  // Save the run, then the proposals with links added by code.
  const finishedAt = new Date()
  const [run] = await db
    .insert(agentRuns)
    .values({ shopId: shop.id, mode: usedMode, provider, model, startedAt, finishedAt, fallbackUsed, error, traceJson: trace.steps })
    .returning()

  const saved = []
  for (const p of report.final) {
    const fullText = await withLinks(db, shop, p, opts.baseUrl)
    const [row] = await db
      .insert(nudges)
      .values({
        agentRunId: run.id,
        shopId: shop.id,
        customerId: p.customer.customer_id,
        kind: p.kind,
        neighbourShopId: p.neighbour?.shop_id ?? null,
        sendWindow: p.send_window,
        reason: p.reason,
        messageText: fullText,
        messageLang: p.message_lang,
        englishGloss: p.english_gloss,
        status: 'proposed',
      })
      .returning()
    saved.push(toApiProposal(row, p.customer.first_name, p.neighbour ? { name: p.neighbour.name, distance_m: p.neighbour.distance_m } : null))
  }

  return {
    run: {
      id: run.id,
      mode: usedMode,
      requested_mode: requested,
      provider,
      model,
      fallback_used: fallbackUsed,
      duration_ms: finishedAt.getTime() - startedAt.getTime(),
      trace: trace.steps,
    },
    proposals: saved,
  }
}

/** Code appends the shop's join link (or the neighbour's, with ?from=) and the stop link. */
async function withLinks(db: Db, shop: ShopRow, p: FinalProposal, baseUrl: string): Promise<string> {
  const [c] = await db
    .select({ stop: consents.stopToken })
    .from(consents)
    .where(and(eq(consents.customerId, p.customer.customer_id), eq(consents.shopId, shop.id)))
    .limit(1)
  const link = p.neighbour ? p.neighbour.link : `${baseUrl}/j/${shop.code}`
  return `${p.message_text}\n${link}${c ? `\nStop messages: ${baseUrl}/x/${c.stop}` : ''}`
}

type NudgeRow = typeof nudges.$inferSelect

export function toApiProposal(row: NudgeRow, firstName: string | null, neighbour: { name: string; distance_m: number } | null) {
  return {
    id: row.id,
    customer_label: firstName ?? 'Customer',
    kind: row.kind,
    send_window: row.sendWindow,
    reason: row.reason,
    message_text: row.messageText,
    message_lang: row.messageLang,
    english_gloss: row.englishGloss,
    neighbour,
    status: row.status,
  }
}

/** GET /api/merchant/agent/runs/latest — the last run with its proposals (the cached plan). */
export async function latestRun(db: Db, shop: ShopRow) {
  const [run] = await db.select().from(agentRuns).where(eq(agentRuns.shopId, shop.id)).orderBy(desc(agentRuns.startedAt)).limit(1)
  if (!run) return null
  const rows = await db.select().from(nudges).where(eq(nudges.agentRunId, run.id))
  const proposals = []
  for (const r of rows) {
    const [c] = await db.select({ name: customers.name }).from(customers).where(eq(customers.id, r.customerId)).limit(1)
    let neighbour: { name: string; distance_m: number } | null = null
    if (r.neighbourShopId) {
      const [nb] = await db.select().from(shops).where(eq(shops.id, r.neighbourShopId)).limit(1)
      if (nb) {
        neighbour = { name: nb.name, distance_m: distanceM(shop, nb) }
      }
    }
    proposals.push(toApiProposal(r, c?.name?.trim().split(/\s+/)[0] ?? null, neighbour))
  }
  return {
    run: {
      id: run.id,
      mode: run.mode,
      provider: run.provider,
      model: run.model,
      fallback_used: run.fallbackUsed,
      duration_ms: run.finishedAt ? run.finishedAt.getTime() - run.startedAt.getTime() : null,
      trace: run.traceJson,
      created_at: run.startedAt.toISOString(),
    },
    proposals,
  }
}
