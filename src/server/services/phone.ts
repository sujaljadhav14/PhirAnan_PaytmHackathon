import { config } from '@/src/config'
import { maskPhone } from '@/src/lib/wa'

const INDIAN_MOBILE = /^[6-9]\d{9}$/

/**
 * Normalise an Indian mobile number to E.164 digits without '+' (91XXXXXXXXXX).
 * Accepts "98XXXXXXXX", "+91 98XXX XXXXX", "098XXXXXXXX". Returns null if invalid.
 * The number is NOT verified (no OTP): say so in the privacy note.
 */
export function normaliseIndianMobile(input: string): string | null {
  let digits = input.replace(/[\s\-()]/g, '')
  if (digits.startsWith('+')) digits = digits.slice(1)
  if (digits.length === 12 && digits.startsWith(config.app.countryCode)) digits = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  if (!INDIAN_MOBILE.test(digits)) return null
  return `${config.app.countryCode}${digits}`
}

/** What a merchant sees for a customer: first name plus masked phone, never the full number. */
export function customerLabel(name: string | null, phone: string): string {
  const first = name?.trim().split(/\s+/)[0]
  return first ? `${first} (${maskPhone(phone)})` : maskPhone(phone)
}

/** Short label for the live feed: first name, or the masked phone when there is no name. */
export function feedLabel(name: string | null, phone: string): string {
  const first = name?.trim().split(/\s+/)[0]
  return first || maskPhone(phone)
}
