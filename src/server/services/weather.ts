import 'server-only'
import { eq } from 'drizzle-orm'
import { config } from '@/src/config'
import type { Db } from '../db/client'
import { weatherCache } from '../db/schema'

// Open-Meteo forecast (free, no key, fair use): attribute it and cache 30 minutes per
// lane in the database (serverless instances share no memory). Any error → null, so the
// UI hides the chip and the agent is told "no weather data".

export interface LaneWeather {
  rain_window: string | null // e.g. "5–8 PM", null when no hour reaches the threshold
  max_precip_probability: number // over the next forecastHours
  source: 'open-meteo'
  fetched_at: string
}

interface OpenMeteoHourly {
  hourly?: { time: string[]; precipitation_probability: (number | null)[] }
}

function fmtHour(h: number): string {
  const hr = ((h + 11) % 12) + 1
  return `${hr}${h < 12 ? ' AM' : ' PM'}`
}

/** Wettest contiguous run of hours at or above the rain threshold, as "5–8 PM". Pure, for tests. */
export function summarise(payload: OpenMeteoHourly, now: Date): Omit<LaneWeather, 'source' | 'fetched_at'> {
  const times = payload.hourly?.time ?? []
  const probs = payload.hourly?.precipitation_probability ?? []
  // Open-Meteo returns local times (timezone=Asia/Kolkata) without an offset.
  const nowLocal = new Date(now.getTime() + 5.5 * 3600_000).toISOString().slice(0, 13)
  const start = Math.max(0, times.findIndex((t) => t.slice(0, 13) >= nowLocal))
  const hours = times.slice(start, start + config.weather.forecastHours).map((t, i) => ({
    hour: Number(t.slice(11, 13)),
    p: probs[start + i] ?? 0,
  }))
  const max = hours.reduce((m, h) => Math.max(m, h.p), 0)
  let best: { from: number; to: number; peak: number } | null = null
  let i = 0
  while (i < hours.length) {
    if (hours[i].p >= config.agent.rainProbabilityThreshold) {
      let j = i
      let peak = 0
      while (j < hours.length && hours[j].p >= config.agent.rainProbabilityThreshold) {
        peak = Math.max(peak, hours[j].p)
        j++
      }
      if (!best || peak > best.peak) best = { from: hours[i].hour, to: (hours[j - 1].hour + 1) % 24, peak }
      i = j
    } else i++
  }
  let window: string | null = null
  if (best) {
    const a = fmtHour(best.from)
    const b = fmtHour(best.to)
    // "5 PM–8 PM" → "5–8 PM" when both ends share AM/PM
    window = a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)}–${b}` : `${a}–${b}`
  }
  return { rain_window: window, max_precip_probability: max }
}

export async function laneWeather(db: Db, lane: { id: number; centerLat: number; centerLon: number }, now = new Date()): Promise<LaneWeather | null> {
  try {
    const [cached] = await db.select().from(weatherCache).where(eq(weatherCache.laneId, lane.id)).limit(1)
    let payload: OpenMeteoHourly
    let fetchedAt: Date
    if (cached && now.getTime() - cached.fetchedAt.getTime() < config.weather.cacheMinutes * 60_000) {
      payload = cached.payload as OpenMeteoHourly
      fetchedAt = cached.fetchedAt
    } else {
      const url = `${config.weather.url}?latitude=${lane.centerLat}&longitude=${lane.centerLon}&hourly=precipitation_probability,precipitation&timezone=Asia%2FKolkata&forecast_days=2`
      const res = await fetch(url, { signal: AbortSignal.timeout(config.weather.timeoutMs), cache: 'no-store' })
      if (!res.ok) return null
      payload = (await res.json()) as OpenMeteoHourly
      fetchedAt = now
      await db
        .insert(weatherCache)
        .values({ laneId: lane.id, fetchedAt, payload })
        .onConflictDoUpdate({ target: weatherCache.laneId, set: { fetchedAt, payload } })
    }
    return { ...summarise(payload, now), source: 'open-meteo', fetched_at: fetchedAt.toISOString() }
  } catch {
    return null
  }
}
