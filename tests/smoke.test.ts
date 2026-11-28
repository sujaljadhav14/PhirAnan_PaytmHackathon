// Smoke tests only (CLAUDE.md: config loads; QR parser). Backend tests come in Phase 2.
import { describe, expect, it } from 'vitest'
import { parseUpiQr, maskUpiId } from '../src/lib/qr'
import { maskPhone, buildWaUrl } from '../src/lib/wa'
import { config } from '../src/config'

describe('config', () => {
  it('loads the caps from docs/AGENT.md', () => {
    expect(config.agent.maxProposalsPerShopPerDay).toBe(3)
    expect(config.agent.customerCooldownDays).toBe(7)
    expect(config.stamps.maxPerCustomerPerShopPerDay).toBe(1)
  })
})

describe('parseUpiQr (fixtures from docs/RESEARCH.md)', () => {
  it('reads pa and pn from a plain UPI QR', () => {
    expect(parseUpiQr('upi://pay?pa=shop@upi&pn=Sharma%20Tea%20Stall')).toEqual({
      pa: 'shop@upi',
      pn: 'Sharma Tea Stall',
      maskedPa: maskUpiId('shop@upi'),
    })
  })

  it('ignores extra fields', () => {
    const r = parseUpiQr('upi://pay?pa=shop@upi&pn=Sharma%20Tea%20Stall&mc=5812&tr=abc123&cu=INR')
    expect(r).toEqual({ pa: 'shop@upi', pn: 'Sharma Tea Stall', maskedPa: maskUpiId('shop@upi') })
  })

  it('decodes the name exactly once', () => {
    expect(parseUpiQr('upi://pay?pa=shop@upi&pn=100%25%20Chai')?.pn).toBe('100% Chai')
    expect(parseUpiQr('upi://pay?pa=shop@upi&pn=Mr+SHARMA')?.pn).toBe('Mr SHARMA')
  })

  it('accepts a QR without a name (the merchant types it)', () => {
    expect(parseUpiQr('upi://pay?pa=shop@upi')?.pn).toBe('')
  })

  it('rejects anything that is not upi://pay with a valid pa', () => {
    expect(parseUpiQr('https://example.com')).toBeNull()
    expect(parseUpiQr('upi://payment?pa=shop@upi')).toBeNull()
    expect(parseUpiQr('upi://pay?pn=NoId')).toBeNull()
    expect(parseUpiQr('upi://pay?pa=not-an-id')).toBeNull()
  })

  it('never shows the full UPI ID in the mask', () => {
    expect(maskUpiId('sharmatea@upi')).not.toContain('sharmatea')
    expect(maskUpiId('sharmatea@upi').endsWith('@upi')).toBe(true)
  })
})

describe('wa helpers', () => {
  it('masks phones as +91 98•••• ••210', () => {
    expect(maskPhone('919800000210')).toBe('+91 98•••• ••210')
    expect(maskPhone('9800000210')).toBe('+91 98•••• ••210')
  })

  it('builds a numberless link when no phone is given (mock mode)', () => {
    expect(buildWaUrl(null, 'Hi there')).toBe('https://wa.me/?text=Hi%20there')
  })
})
