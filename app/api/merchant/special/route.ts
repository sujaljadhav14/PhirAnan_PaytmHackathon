import { specialBody } from '@/src/lib/contract'
import { getDb } from '@/src/server/db/client'
import { requireMerchant } from '@/src/server/auth'
import { handle, json, readBody } from '@/src/server/http'
import { setSpecial } from '@/src/server/services/merchant'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/merchant/special — "Today at my shop" (max 140 characters).
export const POST = handle(async (req: Request) => {
  const db = getDb()
  const shop = await requireMerchant(db, req)
  const { text } = await readBody(req, specialBody)
  return json(await setSpecial(db, shop, text))
})
