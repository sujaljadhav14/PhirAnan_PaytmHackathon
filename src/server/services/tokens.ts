import { createHash, randomBytes } from 'node:crypto'

const SHOP_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const SHOP_CODE_LENGTH = 6

/** Random secret for customer, merchant and stop tokens (URL-safe). Only its hash is stored for auth tokens. */
export function randomToken(bytes = 24): string {
  return randomBytes(bytes).toString('base64url')
}

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

/** 6-character shop code from an alphabet without look-alike characters (no I, L, O, 0, 1). */
export function randomShopCode(): string {
  const buf = randomBytes(SHOP_CODE_LENGTH)
  let code = ''
  for (let i = 0; i < SHOP_CODE_LENGTH; i++) code += SHOP_CODE_ALPHABET[buf[i] % SHOP_CODE_ALPHABET.length]
  return code
}

/**
 * Opaque per-shop customer reference for the merchant UI: not the phone, not the
 * internal id, and different for the same customer at another shop.
 */
export function customerRef(shopTokenHash: string, customerId: number): string {
  return sha256(`${shopTokenHash}:${customerId}`).slice(0, 16)
}
