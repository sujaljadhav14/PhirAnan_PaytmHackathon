// Typed browser client for the Phir Aana API (docs/ARCHITECTURE.md §6).
// The browser never decides eligibility, caps or consent: it only calls the API.
// Tokens live in localStorage and travel as headers; they are never logged.

export type DataMode = 'live' | 'sample_mixed'

export interface ApiShop {
  code: string
  name: string
  category: string
  reward_text: string
  reward_after: number
  lane: { id: number; name: string }
  is_sample: boolean
}

export interface JoinResponse {
  customer_token: string
  stamp: { id: number; stamped_at: string; source: 'scan' | 'paytm_verified'; already_today: boolean; geo_ok: boolean | null }
  shop: ApiShop
  stamp_count_at_shop: number
  reward: { progress: number; target: number; text: string }
  lane: { id: number; name: string; collected: number; total: number }
  consent: { whatsapp_offers: boolean }
  customer: { name: string | null; language: string }
}

export type PassportPin =
  | { collected: true; code: string; name: string; lat: number; lon: number; visits: number; last_visit: string | null }
  | { collected: false; lat: number; lon: number }

export interface PassportResponse {
  lane: { id: number; name: string; center: { lat: number; lon: number } }
  shops: PassportPin[]
  collected: number
  total: number
  quest: { title: string; progress: number; target: number; reason: string; bonus_text: string | null } | null
  weather: { summary: string; max_precip_probability: number; window: string; source: string; fetched_at: string } | null
  data_mode: DataMode
}

export interface ShopCardResponse {
  shop: ApiShop & { lat: number; lon: number }
  visits: number
  reward: { progress: number; target: number; text: string }
  last_visit_days: number | null
  latest_message: { text: string; english_gloss: string; at: string | null } | null
  whatsapp_url: string
  directions_url: string
  can_stop_messages: boolean
  data_mode: DataMode
}

export interface MerchantShop extends ApiShop {
  lat: number
  lon: number
  upi_id_masked: string | null
  whatsapp_set: boolean
  lane_opt_in: boolean
  join_url?: string
}

export interface OnboardRequest {
  upi_uri?: string
  upi_id?: string
  upi_name?: string
  name: string
  category: string
  lat: number
  lon: number
  reward_text: string
  reward_after: number
  whatsapp_phone?: string
  lane_name?: string
  lane_opt_in: boolean
}

export interface OnboardResponse {
  shop: MerchantShop
  merchant_token: string
  join_url: string
}

export type LoginResponse =
  | { status: 'ok'; merchant_token: string; shop: MerchantShop }
  | { status: 'choose'; shops: { code: string; name: string; created_at: string }[] }

export interface DashboardResponse {
  shop: MerchantShop
  today: { stamps: number; new_customers: number; repeat_customers: number }
  week: { stamps: number; unique_customers: number; repeat_customers: number }
  special: { date: string; text: string } | null
  latest_run: unknown | null
  data_mode: DataMode
}

export interface FeedItemDto {
  visit_id: number
  customer_label: string
  at: string
  source: 'scan' | 'paytm_verified'
  visit_number: number
  from_shop: string | null
  is_sample: boolean
}

export interface FeedResponse {
  items: FeedItemDto[]
  server_time: string
}

export interface CustomerRowDto {
  customer_ref: string
  customer_label: string
  visits: number
  last_visit_days: number
  consent_active: boolean
  reward_due: boolean
}

export interface ScoreboardResponse {
  stamps_week: number
  unique_customers: number
  repeat_customers: number
  messages_opened: number
  returned_within_7d: number
  new_via_neighbour: number
  show_ratio: boolean
  notes: { returned: string; sample: string | null }
  data_mode: DataMode
}

export interface AgentTraceStep {
  step: number
  type: 'tool' | 'llm' | 'guardrail' | 'fallback'
  name: string
  summary: string
}

export interface AgentProposal {
  id: number
  customer_label: string
  kind: 'winback' | 'slow_hour' | 'neighbour' | 'special'
  send_window: string
  reason: string
  message_text: string
  message_lang: 'en' | 'hi' | 'mr'
  english_gloss: string
  neighbour: { name: string; distance_m: number } | null
  status: 'proposed' | 'opened' | 'dismissed' | 'superseded'
}

export interface AgentRunResponse {
  run: {
    id: number
    mode: 'loop' | 'single' | 'rules'
    requested_mode?: string
    provider: string
    model: string
    fallback_used: boolean
    duration_ms: number | null
    trace: AgentTraceStep[]
    created_at?: string
  } | null
  proposals: AgentProposal[]
}

/** Error from the API ({ error, message }) or the network (code 'network'). */
export class ApiClientError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message)
  }
}

const CUSTOMER_TOKEN_KEY = 'pa_customer_token'
const CUSTOMER_NAME_KEY = 'pa_customer_name'
const MERCHANT_TOKEN_KEY = 'pa_merchant_token'

function storage(): Storage | null {
  return typeof window === 'undefined' ? null : window.localStorage
}

export const tokens = {
  customer: () => storage()?.getItem(CUSTOMER_TOKEN_KEY) ?? null,
  setCustomer: (token: string, name?: string | null) => {
    storage()?.setItem(CUSTOMER_TOKEN_KEY, token)
    if (name) storage()?.setItem(CUSTOMER_NAME_KEY, name)
  },
  customerName: () => storage()?.getItem(CUSTOMER_NAME_KEY) ?? null,
  clearCustomer: () => {
    storage()?.removeItem(CUSTOMER_TOKEN_KEY)
    storage()?.removeItem(CUSTOMER_NAME_KEY)
  },
  merchant: () => storage()?.getItem(MERCHANT_TOKEN_KEY) ?? null,
  setMerchant: (token: string) => storage()?.setItem(MERCHANT_TOKEN_KEY, token),
  clearMerchant: () => storage()?.removeItem(MERCHANT_TOKEN_KEY),
}

type Auth = 'customer' | 'merchant' | 'none'

function devAgentMode(): 'loop' | 'single' | 'rules' | undefined {
  const m = storage()?.getItem('pa_agent_mode')
  return m === 'loop' || m === 'single' || m === 'rules' ? m : undefined
}

// Never let a screen spin forever: slow networks get a clear "try again" instead.
const REQUEST_TIMEOUT_MS = 20_000
const AGENT_TIMEOUT_MS = 75_000 // the agent route may run an LLM loop (maxDuration 60 s)

async function request<T>(method: string, path: string, opts: { body?: unknown; auth?: Auth; timeoutMs?: number } = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (opts.body !== undefined) headers['content-type'] = 'application/json'
  if (opts.auth === 'customer') {
    const t = tokens.customer()
    if (t) headers['x-customer-token'] = t
  }
  if (opts.auth === 'merchant') {
    const t = tokens.merchant()
    if (t) headers['x-merchant-token'] = t
  }
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      cache: 'no-store',
      signal: AbortSignal.timeout(opts.timeoutMs ?? REQUEST_TIMEOUT_MS),
    })
  } catch (e) {
    if (e instanceof DOMException && (e.name === 'TimeoutError' || e.name === 'AbortError')) {
      throw new ApiClientError(0, 'timeout', 'This is taking too long. Check your connection and try again.')
    }
    throw new ApiClientError(0, 'network', 'No connection. Check your internet and try again.')
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const err = (data ?? {}) as { error?: string; message?: string }
    throw new ApiClientError(res.status, err.error ?? 'server_error', err.message ?? 'Something went wrong. Please try again.')
  }
  return data as T
}

export const api = {
  shop: (code: string) => request<ApiShop & { customer_consent: boolean | null }>('GET', `/shops/${encodeURIComponent(code)}`, { auth: 'customer' }),
  join: (body: {
    shop_code: string
    phone?: string
    name?: string
    language: string
    consent: boolean
    from?: string
    lat?: number
    lon?: number
  }) => request<JoinResponse>('POST', '/join', { body, auth: 'customer' }),
  passport: () => request<PassportResponse>('GET', '/passport', { auth: 'customer' }),
  shopCard: (code: string) => request<ShopCardResponse>('GET', `/passport/shops/${encodeURIComponent(code)}`, { auth: 'customer' }),
  revokeConsent: (shopCode: string) => request<{ ok: true }>('POST', '/consent/revoke', { body: { shop_code: shopCode }, auth: 'customer' }),
  stop: (token: string) => request<{ ok: true; shop_name: string }>('POST', `/stop/${encodeURIComponent(token)}`),
  undoStop: (token: string) => request<{ ok: true; shop_name: string }>('DELETE', `/stop/${encodeURIComponent(token)}`),

  onboard: (body: OnboardRequest) => request<OnboardResponse>('POST', '/merchant/onboard', { body }),
  lookupShop: (body: { upi_id: string }) => request<{ registered: boolean; can_sign_in: boolean }>('POST', '/merchant/lookup', { body }),
  login: (body: { phone: string; upi_id?: string; shop_code?: string }) => request<LoginResponse>('POST', '/merchant/login', { body }),
  me: () => request<MerchantShop>('GET', '/merchant/me', { auth: 'merchant' }),
  updateShop: (body: Partial<{ name: string; category: string; reward_text: string; reward_after: number; whatsapp_phone: string; lane_opt_in: boolean }>) =>
    request<MerchantShop>('PATCH', '/merchant/me', { body, auth: 'merchant' }),
  dashboard: () => request<DashboardResponse>('GET', '/merchant/dashboard', { auth: 'merchant' }),
  feed: (since?: string) =>
    request<FeedResponse>('GET', `/merchant/feed${since ? `?since=${encodeURIComponent(since)}` : ''}`, { auth: 'merchant' }),
  special: (text: string) => request<{ date: string; text: string }>('POST', '/merchant/special', { body: { text }, auth: 'merchant' }),
  customers: () => request<CustomerRowDto[]>('GET', '/merchant/customers', { auth: 'merchant' }),
  rewardGiven: (customerRef: string) =>
    request<{ ok: true }>('POST', '/merchant/rewards/given', { body: { customer_ref: customerRef }, auth: 'merchant' }),
  scoreboard: () => request<ScoreboardResponse>('GET', '/merchant/scoreboard', { auth: 'merchant' }),
  /** Mode: explicit, else the one picked on /dev for this browser, else the server's AGENT_MODE. */
  agentRun: (mode?: 'loop' | 'single' | 'rules') => request<AgentRunResponse>('POST', '/merchant/agent/run', { body: (mode ?? devAgentMode()) ? { mode: mode ?? devAgentMode() } : {}, auth: 'merchant', timeoutMs: AGENT_TIMEOUT_MS }),
  latestRun: () => request<AgentRunResponse>('GET', '/merchant/agent/runs/latest', { auth: 'merchant' }),
  openNudge: (id: number) => request<{ whatsapp_url: string; status: 'opened' }>('POST', `/merchant/nudges/${id}/open`, { auth: 'merchant' }),
  dismissNudge: (id: number) => request<{ status: 'dismissed' }>('POST', `/merchant/nudges/${id}/dismiss`, { auth: 'merchant' }),
}

/** Errors that mean "this browser has no valid token": show the start state, not an error. */
export function isAuthError(e: unknown): boolean {
  return e instanceof ApiClientError && (e.status === 401 || e.code === 'no_passport')
}
