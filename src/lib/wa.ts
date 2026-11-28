// WhatsApp URL builder — src/lib/wa.ts
// Builds wa.me links with pre-filled messages. The app never sends anything:
// the merchant or customer taps the link and WhatsApp opens with the text ready.

/**
 * Build a wa.me URL. With a phone (E.164 digits, no +) the chat opens with that
 * number; with null, WhatsApp asks the user to pick a chat. Mock screens always
 * pass null so a tap can never open a chat with a real stranger.
 */
export function buildWaUrl(phone: string | null, message: string): string {
  const encoded = encodeURIComponent(message)
  return phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`
}

/**
 * Mask a phone number for display.
 * Input: 12 digits with country code, "+" prefixed, or 10 digits.
 * Output: "+91 98•••• ••210"
 */
export function maskPhone(phone: string): string {
  const digits = phone.replace(/^\+/, '').replace(/^91(?=\d{10}$)/, '')
  if (digits.length !== 10) return '+91 ••••• •••••'
  return `+91 ${digits.slice(0, 2)}•••• ••${digits.slice(-3)}`
}
