import 'server-only'
import { eq } from 'drizzle-orm'
import type { Db } from './db/client'
import { customers, merchantSessions, shops } from './db/schema'
import { sha256 } from './services/tokens'
import { ApiError } from './http'

// Demo-grade identity (ARCHITECTURE.md §5): random tokens in localStorage, sent as
// headers; only SHA-256 hashes are stored. Tokens are never logged.

export async function findCustomerByToken(db: Db, token: string | null | undefined) {
  if (!token) return null
  const [row] = await db.select().from(customers).where(eq(customers.tokenHash, sha256(token))).limit(1)
  return row ?? null
}

export async function requireCustomer(db: Db, req: Request) {
  const customer = await findCustomerByToken(db, req.headers.get('x-customer-token'))
  if (!customer) throw new ApiError(401, 'customer_token_missing', 'Scan a shop QR to start your passport.')
  return customer
}

export async function requireMerchant(db: Db, req: Request) {
  const token = req.headers.get('x-merchant-token')
  if (!token) throw new ApiError(401, 'merchant_token_missing', 'Create or open your shop first.')
  const hash = sha256(token)
  let [shop] = await db.select().from(shops).where(eq(shops.merchantTokenHash, hash)).limit(1)
  if (!shop) {
    // A later sign-in with the WhatsApp number (services/merchant-login.ts).
    const [row] = await db
      .select({ shop: shops })
      .from(merchantSessions)
      .innerJoin(shops, eq(shops.id, merchantSessions.shopId))
      .where(eq(merchantSessions.tokenHash, hash))
      .limit(1)
    shop = row?.shop
  }
  if (!shop) throw new ApiError(401, 'merchant_token_invalid', 'This shop link is not valid. Create or open your shop.')
  return shop
}
