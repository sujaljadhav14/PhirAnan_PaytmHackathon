// API request schemas (docs/ARCHITECTURE.md §6). Shared by the route handlers
// (validation) and, in Phase 3, the typed client src/lib/api.ts.
// The browser never decides eligibility, caps or consent: it only calls the API.
import { z } from 'zod'
import { config } from '@/src/config'

const language = z.enum(config.app.languages)
const category = z.enum(config.categories)
const shopCode = z.string().trim().min(1).max(12)

export const joinBody = z.object({
  shop_code: shopCode,
  customer_token: z.string().min(8).max(200).optional(),
  phone: z.string().max(20).optional(),
  name: z.string().trim().max(60).optional(),
  language: language.default(config.app.defaultLanguage),
  consent: z.boolean().default(false),
  lat: z.number().min(-90).max(90).optional(),
  lon: z.number().min(-180).max(180).optional(),
  from: shopCode.optional(),
})
export type JoinBody = z.infer<typeof joinBody>

export const consentRevokeBody = z.object({ shop_code: shopCode })

export const onboardBody = z.object({
  upi_uri: z.string().max(1000).optional(),
  upi_id: z.string().trim().max(100).optional(),
  upi_name: z.string().trim().max(100).optional(),
  name: z.string().trim().min(1).max(60),
  category,
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  reward_text: z.string().trim().min(1).max(80),
  reward_after: z.number().int().min(config.stamps.rewardAfterMin).max(config.stamps.rewardAfterMax),
  whatsapp_phone: z.string().max(20).optional(),
  lane_name: z.string().trim().max(60).optional(),
  lane_opt_in: z.boolean().default(true),
})
export type OnboardBody = z.infer<typeof onboardBody>

/** POST /api/merchant/lookup — is this QR already a shop? */
export const lookupBody = z.object({
  upi_uri: z.string().max(1000).optional(),
  upi_id: z.string().trim().max(100).optional(),
})
export type LookupBody = z.infer<typeof lookupBody>

/** POST /api/merchant/login — open an existing shop with its WhatsApp number (demo: no OTP). */
export const loginBody = z.object({
  phone: z.string().trim().min(1).max(20),
  upi_uri: z.string().max(1000).optional(),
  upi_id: z.string().trim().max(100).optional(),
  shop_code: z.string().trim().min(4).max(12).optional(),
})
export type LoginBody = z.infer<typeof loginBody>

/** PATCH /api/merchant/me — edit shop details after setup (location is not editable here). */
export const updateShopBody = z
  .object({
    name: z.string().trim().min(1).max(60),
    category,
    reward_text: z.string().trim().min(1).max(80),
    reward_after: z.number().int().min(config.stamps.rewardAfterMin).max(config.stamps.rewardAfterMax),
    whatsapp_phone: z.string().max(20), // empty string removes the number
    lane_opt_in: z.boolean(),
  })
  .partial()
export type UpdateShopBody = z.infer<typeof updateShopBody>

export const specialBody = z.object({ text: z.string().trim().min(1).max(140) })

export const rewardGivenBody = z.object({ customer_ref: z.string().min(8).max(64) })

export const devResetBody = z.object({ scope: z.enum(['sample', 'all']).default('sample') })
