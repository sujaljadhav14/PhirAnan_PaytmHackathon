import 'server-only'
import { and, eq, gte, inArray } from 'drizzle-orm'
import { config } from '@/src/config'
import type { Db } from '../db/client'
import { nudges } from '../db/schema'
import { localDate } from '../services/time'
import { render, type Kind, type Lang } from './templates'
import {
  listCandidates,
  neighbourShops,
  recentNudges,
  slowHours,
  todaysSpecial,
  weatherTool,
  fmtHour,
  type Candidate,
  type Neighbour,
  type ShopRow,
  type SlowHours,
  type WeatherTool,
} from './tools'

export interface AgentContext {
  shop: ShopRow
  now: Date
  baseUrl: string
  candidates: Candidate[]
  consenting: number
  inCooldown: number
  slow: SlowHours
  weather: WeatherTool
  neighbours: Neighbour[]
  special: string | null
  recent: Awaited<ReturnType<typeof recentNudges>>
  remainingToday: number
}

/** What a planner (rules or LLM) proposes before the guardrails. */
export interface DraftProposal {
  customer_id: number
  kind: Kind
  neighbour_shop_id?: number | null
  message_text?: string
  message_lang?: string
  english_gloss?: string
  used_facts?: { fact: string; value: unknown }[]
}

/** After the guardrails: every field here was checked or written by code. */
export interface FinalProposal {
  customer: Candidate
  kind: Kind
  neighbour: Neighbour | null
  send_window: string
  reason: string
  message_text: string
  message_lang: Lang
  english_gloss: string
  replaced_by_template: string | null
}

const KINDS: Kind[] = ['winback', 'slow_hour', 'neighbour', 'special']

/** Proposals already made today that still count against the daily cap. */
async function usedToday(db: Db, shop: ShopRow, now: Date): Promise<number> {
  // Midnight today in Asia/Kolkata (UTC+5:30, no daylight saving)
  const start = new Date(`${localDate(now)}T00:00:00+05:30`)
  const rows = await db
    .select({ id: nudges.id })
    .from(nudges)
    .where(and(eq(nudges.shopId, shop.id), gte(nudges.createdAt, start), inArray(nudges.status, ['proposed', 'opened'])))
  return rows.length
}

/** Runs every read-only tool once ("gathered by code" in single and rules modes). */
export async function gatherContext(db: Db, shop: ShopRow, now: Date, baseUrl: string): Promise<AgentContext> {
  // One after another on purpose: many parallel queries on a small pool make postgres.js
  // pipeline them on one connection, which can stall behind Supabase's transaction pooler.
  const cand = await listCandidates(db, shop, now)
  const slow = await slowHours(db, shop, now)
  const weather = await weatherTool(db, shop, now)
  const neighbours = await neighbourShops(db, shop, baseUrl)
  const special = await todaysSpecial(db, shop, now)
  const recent = await recentNudges(db, shop, now)
  const used = await usedToday(db, shop, now)
  return {
    shop,
    now,
    baseUrl,
    candidates: cand.candidates,
    consenting: cand.consenting,
    inCooldown: cand.in_cooldown,
    slow,
    weather,
    neighbours,
    special,
    recent,
    remainingToday: Math.max(0, config.agent.maxProposalsPerShopPerDay - used),
  }
}

function inSlowWindow(c: Candidate, slow: SlowHours): boolean {
  return c.usual_hour !== null && slow.slow_from_hour !== null && c.usual_hour >= slow.slow_from_hour && c.usual_hour < (slow.slow_to_hour ?? 0)
}

/** Rules-mode score (docs/AGENT.md §6). */
export function score(c: Candidate, slow: SlowHours): number {
  return Math.min(c.visits, 10) * 2 + Math.min(c.last_visit_days, 30) / 3 + (inSlowWindow(c, slow) ? 3 : 0)
}

function bestNeighbour(ctx: AgentContext): Neighbour | null {
  return ctx.neighbours.find((n) => n.complementary) ?? null
}

/** Kind chosen by code (rules mode, and the fallback when an LLM picks an impossible kind). */
export function chooseKind(c: Candidate, ctx: AgentContext): Kind {
  if (c.last_visit_days >= config.agent.winbackAfterDays && c.visits >= config.agent.minVisitsForWinback) return 'winback'
  if (ctx.special) return 'special'
  if (bestNeighbour(ctx) && c.visits >= 2) return 'neighbour'
  return 'slow_hour'
}

function kindPossible(kind: Kind, ctx: AgentContext, neighbourId: number | null | undefined): boolean {
  if (kind === 'special') return Boolean(ctx.special)
  if (kind === 'neighbour') return ctx.neighbours.some((n) => n.shop_id === neighbourId)
  return true // slow_hour without a window uses the neutral wording
}

/** Template message for one proposal, with exactly the facts code knows. */
export function templateFor(kind: Kind, c: Candidate, ctx: AgentContext, neighbour: Neighbour | null) {
  return render(kind, c.language, {
    name: c.first_name,
    shop: ctx.shop.name,
    days: c.last_visit_days,
    special: ctx.special ?? undefined,
    window: ctx.slow.slowest_window ?? '',
    other: neighbour?.name,
    distance: neighbour?.distance_m,
    otherReward: neighbour?.reward_text,
    rainWindow: ctx.weather.rain_mention_allowed ? ctx.weather.rain_window : null,
  })
}

/** The reason shown to the merchant is built by code from the facts, never by the LLM. */
export function reasonFor(kind: Kind, c: Candidate, ctx: AgentContext, neighbour: Neighbour | null): string {
  const visits = `Came ${c.visits} time${c.visits === 1 ? '' : 's'}`
  const last = `last visit ${c.last_visit_days === 0 ? 'today' : `${c.last_visit_days} day${c.last_visit_days === 1 ? '' : 's'} ago`}`
  let r: string
  if (kind === 'winback') r = `${visits}, ${last}.`
  else if (kind === 'special') r = `${visits}, ${last}. Today's special: ${ctx.special}.`
  else if (kind === 'neighbour' && neighbour)
    r = `${visits}, ${last}. ${neighbour.name} is ${neighbour.distance_m} m away and suits your customers (${neighbour.category}).`
  else
    r = `${visits}, ${last}.${c.usual_hour !== null ? ` Usually comes around ${fmtHour(c.usual_hour)}.` : ''} Quietest time: ${ctx.slow.slowest_window ?? 'not enough data'}.`
  if (ctx.weather.rain_mention_allowed) r += ` Rain likely ${ctx.weather.rain_window} (${ctx.weather.max_precip_probability}%).`
  return r
}

export function sendWindowFor(kind: Kind, c: Candidate, ctx: AgentContext): string {
  if (ctx.weather.rain_mention_allowed && ctx.weather.rain_window) return `today, before the rain (${ctx.weather.rain_window})`
  if (kind === 'slow_hour' && ctx.slow.slowest_window) return `today ${ctx.slow.slowest_window}`
  if (c.usual_hour !== null) return `today around ${fmtHour(c.usual_hour)}`
  return 'today'
}

/** Rules mode: deterministic ranking plus templates. No LLM. */
export function rulesPlan(ctx: AgentContext): DraftProposal[] {
  const n = Math.min(config.agent.maxProposalsPerRun, ctx.remainingToday)
  return [...ctx.candidates]
    .sort((a, b) => score(b, ctx.slow) - score(a, ctx.slow))
    .slice(0, n)
    .map((c) => {
      const kind = chooseKind(c, ctx)
      const neighbour = kind === 'neighbour' ? bestNeighbour(ctx) : null
      const t = templateFor(kind, c, ctx, neighbour)
      return { customer_id: c.customer_id, kind, neighbour_shop_id: neighbour?.shop_id ?? null, message_text: t.text, message_lang: c.language, english_gloss: t.gloss }
    })
}

// ---------- Guardrails (docs/AGENT.md §5) ----------

const URL_RE = /(https?:\/\/|www\.|\.com\b|\.in\b|wa\.me)/i
const PHONE_RE = /\d{7,}/
const EMOJI_RE = /\p{Extended_Pictographic}/u
const MONEY_RE = /(₹|\brs\.?\s*\d|\d+\s*%|\bpercent\b|\bdiscount\b|\b\d+\s*off\b)/i
const RAIN_RE = /\b(rain|raining|baarish|barish|paus)\b/i
// Common Roman Hindi / Marathi words that do not occur in English messages.
const ROMAN_INDIC_WORDS = new Set([
  'aaj', 'aap', 'aapka', 'aapke', 'aapki', 'hai', 'hain', 'hamara', 'hamari', 'hamare', 'mein', 'lijiye', 'kariye', 'aaiye',
  'ji', 'baje', 'din', 'ho', 'gaye', 'tumhi', 'tumchi', 'aahe', 'ya', 'zale', 'madhe', 'kadun', 'aamhi', 'aamche', 'sathi',
])
const ROMAN_INDIC_MIN_WORDS = 2
// Reward / freebie words in English and Roman Hindi / Marathi.
const REWARD_WORDS_RE = /\b(free|reward|gift|muft|mufat|inaam|inam|bakshish|one more visit|next visit|ek aur|agl[ai] visit|punha ekda)\b/i
/** True if the message repeats the distinctive part of the shop's reward text (e.g. "cutting chai"). */
function mentionsRewardText(s: string, rewardText: string): boolean {
  const key = rewardText.toLowerCase().replace(/\b(free|on|the|\d+(st|nd|rd|th)?|visit|stamp|after|a|an)\b/g, ' ').replace(/\s+/g, ' ').trim()
  // One word ("chai") is too common in a tea shop's messages; match only a multi-word key.
  return key.split(' ').length >= 2 && s.toLowerCase().includes(key)
}
const URGENCY_RE = /\b(only \d+ left|last chance|hurry|limited time)\b/i

function numbersIn(s: string): string[] {
  return s.match(/\d+/g) ?? []
}

/** Numbers a message may contain: facts about THIS customer, the window, the neighbour, and numbers inside allowed texts. */
function allowedNumbers(c: Candidate, ctx: AgentContext, neighbour: Neighbour | null): Set<string> {
  const allowed = new Set<string>([String(c.visits), String(c.last_visit_days)])
  const texts = [ctx.shop.rewardText, ctx.shop.name, ctx.special ?? '', ctx.slow.slowest_window ?? '', ctx.weather.rain_window ?? '']
  if (neighbour) {
    allowed.add(String(neighbour.distance_m))
    texts.push(neighbour.reward_text, neighbour.name)
  }
  if (ctx.weather.rain_mention_allowed && ctx.weather.max_precip_probability !== null) allowed.add(String(ctx.weather.max_precip_probability))
  for (const t of texts) for (const n of numbersIn(t)) allowed.add(n)
  return allowed
}

function factsOk(d: DraftProposal, c: Candidate, ctx: AgentContext, neighbour: Neighbour | null): string | null {
  for (const f of d.used_facts ?? []) {
    const v = f.value
    switch (f.fact) {
      case 'last_visit_days':
        if (Number(v) !== c.last_visit_days) return `last_visit_days ${v} is not ${c.last_visit_days}`
        break
      case 'visits':
        if (Number(v) !== c.visits) return `visits ${v} is not ${c.visits}`
        break
      case 'rain':
        if (!ctx.weather.rain_mention_allowed || Number(v) !== ctx.weather.max_precip_probability) return 'rain not in the weather data'
        break
      case 'special':
        if (!ctx.special || String(v) !== ctx.special) return 'special is not today’s special'
        break
      case 'reward':
        if (String(v) !== ctx.shop.rewardText && String(v) !== neighbour?.reward_text) return 'reward is not the shop’s reward'
        break
      case 'distance_m':
        if (!neighbour || Number(v) !== neighbour.distance_m) return 'distance does not match'
        break
      default:
        break // unknown fact names are ignored; the number check below still applies
    }
  }
  return null
}

/** Why a message must be replaced by the template, or null if it passes. */
function messageProblem(d: DraftProposal, c: Candidate, ctx: AgentContext, neighbour: Neighbour | null): string | null {
  const text = d.message_text ?? ''
  const gloss = d.english_gloss ?? ''
  if (!text.trim() || !gloss.trim()) return 'empty message'
  // Our own template (rules mode) is trusted text written by code.
  const t = templateFor(d.kind, c, ctx, neighbour)
  if (text === t.text && gloss === t.gloss) return null
  if (d.message_lang !== c.language) return `language ${d.message_lang ?? '?'} is not the customer's (${c.language})`
  if (!config.agent.llmLanguages.includes(c.language)) return `${c.language} uses the reviewed template`
  // An English customer must get English: catch Roman Hindi / Marathi labelled "en".
  // (Hindi vs Marathi in Roman script cannot be told apart reliably: a native speaker reviews those.)
  if (c.language === 'en') {
    const words = new Set((text.toLowerCase().match(/[a-z]+/g) ?? []).filter((w) => ROMAN_INDIC_WORDS.has(w)))
    if (words.size >= ROMAN_INDIC_MIN_WORDS) return 'not written in English'
  }
  if (text.length > config.agent.messageMaxChars) return 'message too long'
  // The reward may be mentioned only when the customer is one stamp away: otherwise a
  // message like "one more visit and you get free chai" is a false promise.
  if (c.stamps_to_reward !== 1 && (REWARD_WORDS_RE.test(text) || REWARD_WORDS_RE.test(gloss) || mentionsRewardText(text + ' ' + gloss, ctx.shop.rewardText))) {
    return `mentions the reward but ${c.stamps_to_reward} stamps are still needed`
  }
  for (const s of [text, gloss]) {
    if (URL_RE.test(s)) return 'contains a link (code adds links)'
    if (PHONE_RE.test(s)) return 'contains a phone number'
    if (EMOJI_RE.test(s)) return 'contains emoji'
    if (URGENCY_RE.test(s)) return 'fake urgency'
    const money = s.match(MONEY_RE)
    if (money) {
      const allowedTexts = [ctx.shop.rewardText, ctx.special ?? '', neighbour?.reward_text ?? ''].join(' ').toLowerCase()
      if (!allowedTexts.includes(money[0].toLowerCase())) return 'price or discount not in the reward or special'
    }
    if (RAIN_RE.test(s) && !ctx.weather.rain_mention_allowed) return 'mentions rain without weather data'
  }
  const allowed = allowedNumbers(c, ctx, neighbour)
  const bad = [...numbersIn(text), ...numbersIn(gloss)].find((n) => !allowed.has(n))
  if (bad) return `number ${bad} not in the data`
  return factsOk(d, c, ctx, neighbour)
}

export interface GuardrailReport {
  final: FinalProposal[]
  droppedNotAllowed: number
  droppedDuplicate: number
  droppedCap: number
  kindChanged: number
  replaced: { customer: string; reason: string }[]
}

/**
 * Applied to every plan, rules or LLM. Consent and cooldown were enforced by
 * list_candidates; here: allowed IDs only, one proposal per customer, caps, kind
 * sanity, language, facts and numbers, length, links, phones, emoji, prices, rain.
 */
export function applyGuardrails(ctx: AgentContext, drafts: DraftProposal[]): GuardrailReport {
  const byId = new Map(ctx.candidates.map((c) => [c.customer_id, c]))
  const cap = Math.min(config.agent.maxProposalsPerRun, ctx.remainingToday)
  const seen = new Set<number>()
  const report: GuardrailReport = { final: [], droppedNotAllowed: 0, droppedDuplicate: 0, droppedCap: 0, kindChanged: 0, replaced: [] }

  for (const d of drafts) {
    const c = byId.get(Number(d.customer_id))
    if (!c) {
      report.droppedNotAllowed++
      continue
    }
    if (seen.has(c.customer_id)) {
      report.droppedDuplicate++
      continue
    }
    if (report.final.length >= cap) {
      report.droppedCap++
      continue
    }
    seen.add(c.customer_id)

    let kind: Kind = KINDS.includes(d.kind) ? d.kind : chooseKind(c, ctx)
    let neighbour = kind === 'neighbour' ? ctx.neighbours.find((n) => n.shop_id === d.neighbour_shop_id) ?? null : null
    if (!kindPossible(kind, ctx, neighbour?.shop_id)) {
      kind = chooseKind(c, ctx)
      neighbour = kind === 'neighbour' ? bestNeighbour(ctx) : null
      report.kindChanged++
    }

    let text = d.message_text ?? ''
    let gloss = d.english_gloss ?? ''
    let replaced: string | null = messageProblem({ ...d, kind }, c, ctx, neighbour)
    if (replaced) {
      const t = templateFor(kind, c, ctx, neighbour)
      text = t.text
      gloss = t.gloss
      report.replaced.push({ customer: c.first_name ?? `customer ${c.customer_id}`, reason: replaced })
    }
    report.final.push({
      customer: c,
      kind,
      neighbour,
      send_window: sendWindowFor(kind, c, ctx),
      reason: reasonFor(kind, c, ctx, neighbour),
      message_text: text,
      message_lang: c.language,
      english_gloss: gloss,
      replaced_by_template: replaced,
    })
  }
  return report
}
