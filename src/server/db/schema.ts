// Database schema (docs/ARCHITECTURE.md §4). Postgres on Supabase, via Drizzle.
// Every table has Row Level Security enabled and NO policies, so Supabase's public
// REST API cannot read anything; the app connects with the database role.
// Timestamps are timestamptz (UTC). visits.local_date is the Asia/Kolkata date.
import {
  pgTable,
  serial,
  integer,
  text,
  boolean,
  doublePrecision,
  timestamp,
  date,
  jsonb,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core'

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
const isSample = () => boolean('is_sample').notNull().default(false)

export const lanes = pgTable('lanes', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  centerLat: doublePrecision('center_lat').notNull(),
  centerLon: doublePrecision('center_lon').notNull(),
  createdAt: createdAt(),
  isSample: isSample(),
}).enableRLS()

export const shops = pgTable(
  'shops',
  {
    id: serial('id').primaryKey(),
    code: text('code').notNull(),
    name: text('name').notNull(),
    category: text('category').notNull(),
    upiId: text('upi_id'),
    upiName: text('upi_name'),
    lat: doublePrecision('lat').notNull(),
    lon: doublePrecision('lon').notNull(),
    laneId: integer('lane_id').notNull().references(() => lanes.id),
    laneOptIn: boolean('lane_opt_in').notNull().default(true),
    rewardText: text('reward_text').notNull(),
    rewardAfter: integer('reward_after').notNull(),
    whatsappPhone: text('whatsapp_phone'),
    merchantTokenHash: text('merchant_token_hash').notNull(),
    createdAt: createdAt(),
    isSample: isSample(),
  },
  (t) => [
    uniqueIndex('shops_code_uq').on(t.code),
    uniqueIndex('shops_merchant_token_uq').on(t.merchantTokenHash),
    index('shops_lane_idx').on(t.laneId),
  ]
).enableRLS()

export const customers = pgTable(
  'customers',
  {
    id: serial('id').primaryKey(),
    tokenHash: text('token_hash').notNull(),
    phone: text('phone').notNull(), // E.164 digits (91XXXXXXXXXX), unverified: no OTP
    name: text('name'),
    language: text('language').notNull().default('en'),
    createdAt: createdAt(),
    isSample: isSample(),
  },
  (t) => [uniqueIndex('customers_token_uq').on(t.tokenHash), uniqueIndex('customers_phone_uq').on(t.phone)]
).enableRLS()

export const consents = pgTable(
  'consents',
  {
    id: serial('id').primaryKey(),
    customerId: integer('customer_id').notNull().references(() => customers.id, { onDelete: 'cascade' }),
    shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    grantedAt: timestamp('granted_at', { withTimezone: true }).notNull().defaultNow(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    stopToken: text('stop_token').notNull(),
  },
  (t) => [
    uniqueIndex('consents_customer_shop_uq').on(t.customerId, t.shopId),
    uniqueIndex('consents_stop_token_uq').on(t.stopToken),
  ]
).enableRLS()

export const visits = pgTable(
  'visits',
  {
    id: serial('id').primaryKey(),
    shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    customerId: integer('customer_id').notNull().references(() => customers.id, { onDelete: 'cascade' }),
    visitedAt: timestamp('visited_at', { withTimezone: true }).notNull().defaultNow(),
    localDate: date('local_date').notNull(),
    source: text('source').notNull(), // 'scan' | 'paytm_verified'
    amountPaise: integer('amount_paise'),
    txnId: text('txn_id'),
    geoOk: boolean('geo_ok'),
    fromShopId: integer('from_shop_id').references(() => shops.id, { onDelete: 'set null' }),
    isSample: isSample(),
  },
  (t) => [
    // One stamp per customer, shop and day: enforced by the database.
    uniqueIndex('visits_one_per_day_uq').on(t.shopId, t.customerId, t.localDate),
    // One stamp per payment (V2). NULLs do not collide in a Postgres unique index.
    uniqueIndex('visits_txn_uq').on(t.txnId),
    index('visits_shop_time_idx').on(t.shopId, t.visitedAt),
    index('visits_customer_time_idx').on(t.customerId, t.visitedAt),
  ]
).enableRLS()

export const specials = pgTable(
  'specials',
  {
    id: serial('id').primaryKey(),
    shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    localDate: date('local_date').notNull(),
    text: text('text').notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('specials_shop_date_idx').on(t.shopId, t.localDate)]
).enableRLS()

export const agentRuns = pgTable(
  'agent_runs',
  {
    id: serial('id').primaryKey(),
    shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    mode: text('mode').notNull(),
    provider: text('provider').notNull(),
    model: text('model').notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
    fallbackUsed: boolean('fallback_used').notNull().default(false),
    error: text('error'),
    traceJson: jsonb('trace_json').notNull().default([]),
  },
  (t) => [index('agent_runs_shop_idx').on(t.shopId, t.startedAt)]
).enableRLS()

export const nudges = pgTable(
  'nudges',
  {
    id: serial('id').primaryKey(),
    agentRunId: integer('agent_run_id').notNull().references(() => agentRuns.id, { onDelete: 'cascade' }),
    shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    customerId: integer('customer_id').notNull().references(() => customers.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull(), // winback | slow_hour | neighbour | special
    neighbourShopId: integer('neighbour_shop_id').references(() => shops.id, { onDelete: 'set null' }),
    sendWindow: text('send_window').notNull(),
    reason: text('reason').notNull(),
    messageText: text('message_text').notNull(),
    messageLang: text('message_lang').notNull(),
    englishGloss: text('english_gloss').notNull(),
    status: text('status').notNull().default('proposed'), // proposed | opened | dismissed
    createdAt: createdAt(),
    decidedAt: timestamp('decided_at', { withTimezone: true }),
  },
  (t) => [
    index('nudges_shop_time_idx').on(t.shopId, t.createdAt),
    index('nudges_customer_time_idx').on(t.customerId, t.createdAt),
  ]
).enableRLS()

export const quests = pgTable(
  'quests',
  {
    id: serial('id').primaryKey(),
    laneId: integer('lane_id').notNull().references(() => lanes.id, { onDelete: 'cascade' }),
    weekStart: date('week_start').notNull(),
    title: text('title').notNull(),
    targetCount: integer('target_count').notNull(),
    reasonText: text('reason_text').notNull(),
    bonusText: text('bonus_text'),
  },
  (t) => [uniqueIndex('quests_lane_week_uq').on(t.laneId, t.weekStart)]
).enableRLS()

export const rewards = pgTable(
  'rewards',
  {
    id: serial('id').primaryKey(),
    shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    customerId: integer('customer_id').notNull().references(() => customers.id, { onDelete: 'cascade' }),
    earnedAt: timestamp('earned_at', { withTimezone: true }).notNull().defaultNow(),
    givenAt: timestamp('given_at', { withTimezone: true }),
  },
  (t) => [index('rewards_shop_customer_idx').on(t.shopId, t.customerId)]
).enableRLS()

export const weatherCache = pgTable('weather_cache', {
  laneId: integer('lane_id')
    .primaryKey()
    .references(() => lanes.id, { onDelete: 'cascade' }),
  fetchedAt: timestamp('fetched_at', { withTimezone: true }).notNull(),
  payload: jsonb('payload').notNull(),
}).enableRLS()

// Extra merchant sign-ins (WhatsApp number on another device). The shop's first token
// stays in shops.merchant_token_hash; each later sign-in adds a row here so signing in
// on a laptop does not sign the phone out. Only SHA-256 hashes are stored.
export const merchantSessions = pgTable(
  'merchant_sessions',
  {
    id: serial('id').primaryKey(),
    shopId: integer('shop_id').notNull().references(() => shops.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('merchant_sessions_token_uq').on(t.tokenHash), index('merchant_sessions_shop_idx').on(t.shopId)]
).enableRLS()

export const schema = {
  lanes,
  shops,
  customers,
  consents,
  visits,
  specials,
  agentRuns,
  nudges,
  quests,
  rewards,
  weatherCache,
  merchantSessions,
}
