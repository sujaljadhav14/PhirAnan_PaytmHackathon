// QR parser — src/lib/qr.ts
// Reads only pa (UPI ID) and pn (payee name) from a UPI URI.
// Handles: upi://pay?pa=shop@upi&pn=Sharma%20Tea%20Stall
// and the same with extra fields like &mc=5812&tr=abc123&cu=INR
// Never displays or logs a full UPI ID.

export interface ParsedUpiQr {
  pa: string        // UPI ID (masked for display; store full server-side)
  pn: string        // Payee name, URL-decoded (may be empty if omitted in QR)
  maskedPa: string  // e.g. sh••@upi
  qrType: string    // e.g. "UPI Payment QR"
}

export function isValidUpiId(upiId: string): boolean {
  return /^[\w.\-]{2,}@[a-zA-Z0-9.\-]{2,}$/.test(upiId.trim())
}

export function parseUpiQr(raw: string): ParsedUpiQr | null {
  try {
    if (!raw.toLowerCase().startsWith('upi://pay')) return null
    // Replace upi:// with https:// so URL can parse it
    const url = new URL(raw.replace(/^upi:\/\//i, 'https://dummy.local/'))
    const pa = url.searchParams.get('pa')?.trim()
    const pnRaw = url.searchParams.get('pn')?.trim() ?? ''
    if (!pa || !isValidUpiId(pa)) return null
    return {
      pa,
      pn: pnRaw ? decodeURIComponent(pnRaw) : '',
      maskedPa: maskUpiId(pa),
      qrType: 'UPI Payment QR',
    }
  } catch {
    return null
  }
}

/**
 * Mask a UPI ID for display.
 * e.g. "sharma@paytm" → "sh••••@paytm"
 */
export function maskUpiId(upiId: string): string {
  const atIdx = upiId.indexOf('@')
  if (atIdx < 0) return '••••@••••'
  const handle = upiId.slice(0, atIdx)
  const domain = upiId.slice(atIdx + 1)
  const visible = handle.length > 2 ? handle.slice(0, 2) : handle.slice(0, 1)
  const masked = visible + '••'.padEnd(handle.length - visible.length, '•')
  return `${masked}@${domain}`
}
