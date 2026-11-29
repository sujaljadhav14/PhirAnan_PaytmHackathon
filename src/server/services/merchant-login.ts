import 'server-only'
import { and, desc, eq, sql } from 'drizzle-orm'
import type { LoginBody, LookupBody } from '@/src/lib/contract'
import type { Db } from '../db/client'
import { merchantSessions, shops } from '../db/schema'
import { ApiError } from '../http'
import { merchantShop } from './merchant'
import { normaliseIndianMobile } from './phone'
import { isValidUpiId, parseUpiQr } from './upi-parser'
import { randomToken, sha256 } from './tokens'

// Demo-grade sign-in for a shop that already exists: the WhatsApp number saved on the
// shop opens its dashboard on a new device. No OTP and no password (OTP is on the Cut
// list for V1), so anyone who knows the number can open the shop: fine for a demo,
// not for real merchants.

const MAX_CHOICES = 5

/** UPI ID from a scanned QR or a typed ID; null when neither was given. */
function upiFrom(body: { upi_uri?: string; upi_id?: string }): string | null {
  if (body.upi_uri) {
    const parsed = parseUpiQr(body.upi_uri)
    if (!parsed) throw new ApiError(400, 'invalid_upi_qr', 'This is not a UPI payment QR. Try again or type the details.')
    return parsed.pa
  }
  if (body.upi_id) {
    if (!isValidUpiId(body.upi_id)) throw new ApiError(400, 'invalid_upi_id', 'Enter a UPI ID like shop@upi.')
    return body.upi_id.trim()
  }
  return null
}

const sameUpi = (upiId: string) => sql`lower(${shops.upiId}) = lower(${upiId})`

/** POST /api/merchant/lookup — is there already a shop for this QR? (Used right after a scan.) */
export async function lookupShop(db: Db, body: LookupBody) {
  const upiId = upiFrom(body)
  if (!upiId) throw new ApiError(400, 'upi_missing', 'Scan your QR or type your UPI ID.')
  const rows = await db
    .select({ phone: shops.whatsappPhone })
    .from(shops)
    .where(and(sameUpi(upiId), eq(shops.isSample, false)))
  return { registered: rows.length > 0, can_sign_in: rows.some((r) => Boolean(r.phone)) }
}

/**
 * POST /api/merchant/login — WhatsApp number (plus the scanned UPI ID, or a shop code
 * picked from a short list) → a new merchant token for that shop. Each sign-in adds a
 * merchant_sessions row, so other devices stay signed in.
 */
export async function loginShop(db: Db, body: LoginBody) {
  const phone = normaliseIndianMobile(body.phone)
  if (!phone) throw new ApiError(400, 'invalid_phone', 'Enter a valid 10-digit WhatsApp number.')
  const upiId = upiFrom(body)

  const filters = [eq(shops.whatsappPhone, phone), eq(shops.isSample, false)]
  if (upiId) filters.push(sameUpi(upiId))
  if (body.shop_code) filters.push(eq(shops.code, body.shop_code.toUpperCase()))
  const matches = await db
    .select()
    .from(shops)
    .where(and(...filters))
    .orderBy(desc(shops.createdAt))
    .limit(MAX_CHOICES)

  if (matches.length === 0) {
    throw new ApiError(
      404,
      'shop_not_found',
      upiId
        ? 'This WhatsApp number is not saved on the shop for this QR. Check the number, or create the shop again.'
        : 'No shop has this WhatsApp number. Check the number, or create your shop.'
    )
  }
  // Several shops on one number: let the merchant pick (same person, so names are fine to show).
  if (matches.length > 1) {
    return {
      status: 'choose' as const,
      shops: matches.map((s) => ({ code: s.code, name: s.name, created_at: s.createdAt.toISOString() })),
    }
  }

  const shop = matches[0]
  const merchantToken = randomToken()
  await db.insert(merchantSessions).values({ shopId: shop.id, tokenHash: sha256(merchantToken) })
  return { status: 'ok' as const, merchant_token: merchantToken, shop: await merchantShop(db, shop) }
}
