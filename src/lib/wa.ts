// WhatsApp URL builder — src/lib/wa.ts
// Builds wa.me links with pre-filled messages.
// Never exposes full phone numbers in URLs to the UI layer.

/**
 * Build a wa.me URL for the given phone number and message.
 * @param phone E.164 digits without + (e.g. "919876543210")
 * @param message The pre-filled message text
 */
export function buildWaUrl(phone: string, message: string): string {
  const encoded = encodeURIComponent(message)
  return `https://wa.me/${phone}?text=${encoded}`
}

/**
 * Mask a phone number for display.
 * Input: "919876543210" or "+919876543210" or "9876543210"
 * Output: "+91 98•••• ••210"
 */
export function maskPhone(phone: string): string {
  // Strip leading + or country code
  const digits = phone.replace(/^\+/, '').replace(/^91/, '')
  if (digits.length !== 10) return '+91 ••••• •••••'
  return `+91 ${digits.slice(0, 2)}•••• ••${digits.slice(-3)}`
}
