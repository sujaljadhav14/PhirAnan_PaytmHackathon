// QR parser — src/lib/qr.ts
// Reads only pa (UPI ID) and pn (payee name) from a UPI URI and ignores every
// other field. Handles: upi://pay?pa=shop@upi&pn=Sharma%20Tea%20Stall
// and the same with extra fields like &mc=5812&tr=abc123&cu=INR.
// Never displays or logs a full UPI ID: the UI shows maskedPa.

export interface ParsedUpiQr {
  pa: string        // UPI ID (show only maskedPa in the UI)
  pn: string        // Payee name, URL-decoded once; empty if the QR has none
  maskedPa: string  // e.g. sh••@upi
}

const UPI_ID = /^[\w.\-]{2,}@[a-zA-Z0-9.\-]{2,}$/

export function isValidUpiId(upiId: string): boolean {
  return UPI_ID.test(upiId.trim())
}

export function parseUpiQr(raw: string): ParsedUpiQr | null {
  const text = raw.trim()
  // Only upi://pay with a query string (upi://payment… or upi://collect are rejected)
  const match = /^upi:\/\/pay\?(.*)$/i.exec(text)
  if (!match) return null
  // URLSearchParams decodes %XX and '+' exactly once.
  const params = new URLSearchParams(match[1])
  const pa = params.get('pa')?.trim() ?? ''
  if (!isValidUpiId(pa)) return null
  const pn = params.get('pn')?.trim() ?? ''
  return { pa, pn, maskedPa: maskUpiId(pa) }
}

/**
 * Mask a UPI ID for display.
 * e.g. "sharma@upi" → "sh••••@upi"
 */
export function maskUpiId(upiId: string): string {
  const atIdx = upiId.indexOf('@')
  if (atIdx < 0) return '••••@••••'
  const handle = upiId.slice(0, atIdx)
  const domain = upiId.slice(atIdx + 1)
  const visible = handle.length > 2 ? handle.slice(0, 2) : handle.slice(0, 1)
  const masked = visible + '•'.repeat(Math.max(2, handle.length - visible.length))
  return `${masked}@${domain}`
}
