// Phir Aana — typed config (converted from config.yaml)
// Single source of truth for all tunables. No magic numbers in code.

export const config = {
  app: {
    name: 'Phir Aana',
    timezone: 'Asia/Kolkata',
    languages: ['en', 'hi', 'mr'] as const,
    defaultLanguage: 'en' as const,
    countryCode: '91',
  },

  stamps: {
    maxPerCustomerPerShopPerDay: 1,
    geoRadiusM: 300, // generous; only sets geo_ok, never blocks a stamp
    rewardAfterDefault: 5,
    rewardAfterMin: 3,
    rewardAfterMax: 10,
  },

  lane: {
    joinRadiusM: 500, // new shop joins nearest lane within this distance, else creates one
    neighbourRadiusM: 400, // neighbour_shops tool distance cap
    questTargetDefault: 3, // distinct shops to visit in a week
  },

  agent: {
    maxProposalsPerRun: 3,
    maxProposalsPerShopPerDay: 3,
    maxToolCalls: 8, // loop mode; about 6 expected
    llmTimeoutS: 20,
    customerCooldownDays: 7, // one message per customer per week per shop
    winbackAfterDays: 10,
    minVisitsForWinback: 2,
    slowWindowHours: 2,
    rainProbabilityThreshold: 60, // percent; rain may be mentioned only at or above this
    rainMentionCategories: ['tea', 'cafe', 'snacks', 'bakery', 'juice'],
    messageMaxChars: 220,
    candidateLimit: 15,
    poorFitCategories: ['kirana'], // show onboarding hint: daily-need shops benefit less
    minVisitsForSlowWindow: 20, // below this many visits in 28 days, do not call a window "slow"
    openHoursTrim: 0.05, // share of earliest and latest stamps ignored when finding opening hours
    historyDays: 28, // visits-by-hour window for get_slow_hours
    recentNudgeDays: 14, // recent_nudges() look-back
    llmTemperature: 0.2,
    llmMaxOutputTokens: 4000, // reasoning models spend part of this on thinking before the answer
    llmMaxRetryWaitS: 20, // on HTTP 429, wait this long at most (once) before giving up
    llmReasoningEffort: 'low' as const,
    // Languages in which the LLM's own wording is used. Others always get the template:
    // tested 29 Nov, gpt-oss-120b wrote Hindi for Marathi customers.
    llmLanguages: ['en', 'hi'] as readonly string[], // sent to reasoning models that accept it (e.g. gpt-oss on Groq)
  },

  scoreboard: {
    returnWindowDays: 7,
    minMessagesToShowRatio: 5, // below this, show counts only and "too few" note
  },

  weather: {
    provider: 'open-meteo' as const,
    cacheMinutes: 30,
    forecastHours: 12, // look this far ahead for a rain window
    url: 'https://api.open-meteo.com/v1/forecast',
    timeoutMs: 5000,
  },

  categories: [
    'tea', 'cafe', 'bakery', 'juice', 'snacks',
    'salon', 'tailor', 'repair', 'kirana', 'other',
  ] as const,

  complementaryCategories: {
    tea: ['bakery', 'snacks'],
    cafe: ['bakery', 'salon'],
    bakery: ['tea', 'cafe', 'juice'],
    juice: ['snacks', 'bakery'],
    snacks: ['tea', 'juice'],
    salon: ['cafe', 'tea'],
    tailor: ['cafe', 'tea'],
    repair: ['tea', 'cafe'],
    kirana: [] as string[],
    other: [] as string[],
  } as Record<string, string[]>,

  dev: {
    seedLaneName: 'Marol Lane',
    seedCenter: { lat: 19.1136, lon: 72.8697 },
  },
} as const

export type Category = typeof config.categories[number]
export type Language = typeof config.app.languages[number]
