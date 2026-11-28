// Server-side UPI QR parsing. Same rules as the browser (src/lib/qr.ts): accept only
// upi://pay, read only pa and pn, URL-decode once, ignore every other field.
export { parseUpiQr, isValidUpiId, maskUpiId } from '@/src/lib/qr'
export type { ParsedUpiQr } from '@/src/lib/qr'
