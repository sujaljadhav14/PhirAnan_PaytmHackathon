import { config } from '@/src/config'

const DAY_MS = 24 * 60 * 60 * 1000

/** Calendar date (YYYY-MM-DD) in the app timezone (Asia/Kolkata). Used for the one-stamp-per-day rule. */
export function localDate(at: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: config.app.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(at)
}

/** Whole local days between two instants (local calendar dates, not 24 h blocks). */
export function daysBetween(earlier: Date, later: Date = new Date()): number {
  const a = Date.parse(`${localDate(earlier)}T00:00:00Z`)
  const b = Date.parse(`${localDate(later)}T00:00:00Z`)
  return Math.round((b - a) / DAY_MS)
}

/** Monday of the local week containing `at`, as YYYY-MM-DD. */
export function weekStart(at: Date = new Date()): string {
  const d = new Date(`${localDate(at)}T00:00:00Z`)
  const dow = (d.getUTCDay() + 6) % 7 // Monday = 0
  return new Date(d.getTime() - dow * DAY_MS).toISOString().slice(0, 10)
}

/** Local date `n` days before `at`. */
export function localDateDaysAgo(n: number, at: Date = new Date()): string {
  const d = new Date(`${localDate(at)}T00:00:00Z`)
  return new Date(d.getTime() - n * DAY_MS).toISOString().slice(0, 10)
}
