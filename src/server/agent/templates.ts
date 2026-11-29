// Message templates (docs/AGENT.md §6). Roman Hindi and Marathi are UNREVIEWED:
// a native speaker must read them before the demo. Rules mode uses these directly;
// the LLM modes fall back to them whenever a guardrail rejects the model's text.

export type Lang = 'en' | 'hi' | 'mr'
export type Kind = 'winback' | 'slow_hour' | 'neighbour' | 'special'

export interface TemplateVars {
  name: string | null
  shop: string
  days?: number
  special?: string
  window?: string
  other?: string
  distance?: number
  otherReward?: string
  rainWindow?: string | null
}

const NAME_FALLBACK: Record<Lang, string> = { en: 'there', hi: 'Namaste', mr: 'Namaskar' }

const T: Record<Kind, Record<Lang, (v: Required<Omit<TemplateVars, 'rainWindow'>>) => string>> = {
  winback: {
    en: (v) => `Hi ${v.name}, it's been ${v.days} days! ${v.shop} is looking forward to seeing you. Come by today?`,
    hi: (v) => `${v.name} ji, ${v.days} din ho gaye! ${v.shop} mein aapka intezaar hai. Aaj aaiye?`,
    mr: (v) => `${v.name}, ${v.days} divas zale! ${v.shop} madhe tumchi vaat pahtoy. Aaj yeta ka?`,
  },
  special: {
    en: (v) => `Hi ${v.name}! Today at ${v.shop}: ${v.special}. See you soon?`,
    hi: (v) => `${v.name} ji, aaj ${v.shop} mein: ${v.special}. Aaiye na!`,
    mr: (v) => `${v.name}, aaj ${v.shop} madhe: ${v.special}. Ya na!`,
  },
  neighbour: {
    en: (v) => `Hi ${v.name}! Our neighbour ${v.other} (${v.distance} m away) has: ${v.otherReward}. Say hi from ${v.shop}.`,
    hi: (v) => `${v.name} ji, hamare padosi ${v.other} (${v.distance} m door) mein: ${v.otherReward}. ${v.shop} ki taraf se namaste!`,
    mr: (v) => `${v.name}, aamche shejari ${v.other} (${v.distance} m javal) yethe: ${v.otherReward}. ${v.shop} kadun namaskar!`,
  },
  // Without a known quiet window (too few visits) the message makes no claim about the time.
  slow_hour: {
    en: (v) => (v.window ? `Hi ${v.name}! ${v.shop} is quiet ${v.window} today, a good time to drop by.` : `Hi ${v.name}! ${v.shop} would be happy to see you again soon.`),
    hi: (v) => (v.window ? `${v.name} ji, aaj ${v.window} ${v.shop} mein bheed kam hai. Aaram se aaiye!` : `${v.name} ji, ${v.shop} mein phir aaiye!`),
    mr: (v) => (v.window ? `${v.name}, aaj ${v.window} ${v.shop} madhe gardi kami aahe. Nivantpane ya!` : `${v.name}, ${v.shop} madhe punha ya!`),
  },
}

const RAIN: Record<Lang, (w: string) => string> = {
  en: (w) => ` Rain is expected ${w}.`,
  hi: (w) => ` ${w} baarish ho sakti hai.`,
  mr: (w) => ` ${w} paus padu shakto.`,
}

function fill(v: TemplateVars, lang: Lang): Required<Omit<TemplateVars, 'rainWindow'>> {
  return {
    name: v.name || NAME_FALLBACK[lang],
    shop: v.shop,
    days: v.days ?? 0,
    special: v.special ?? '',
    window: v.window ?? '',
    other: v.other ?? '',
    distance: v.distance ?? 0,
    otherReward: v.otherReward ?? '',
  }
}

/** Message in the customer's language plus the English gloss for the merchant (same values). */
export function render(kind: Kind, lang: Lang, v: TemplateVars): { text: string; gloss: string } {
  const rain = v.rainWindow ?? null
  const text = T[kind][lang](fill(v, lang)) + (rain ? RAIN[lang](rain) : '')
  const gloss = T[kind].en(fill(v, 'en')) + (rain ? RAIN.en(rain) : '')
  return { text, gloss }
}
