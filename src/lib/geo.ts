'use client'

const QUIET_LOCATION_TIMEOUT_MS = 3000
const QUIET_LOCATION_MAX_AGE_MS = 5 * 60_000

/**
 * The phone's location ONLY if the browser already has permission: never shows a
 * prompt, never waits more than a few seconds, and null on any problem. Used for the
 * generous "near the shop" check on a stamp, which never blocks the stamp.
 */
export async function quietLocation(): Promise<{ lat: number; lon: number } | null> {
  try {
    if (!navigator.geolocation || !navigator.permissions) return null
    const p = await navigator.permissions.query({ name: 'geolocation' as PermissionName })
    if (p.state !== 'granted') return null
    return await new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        () => resolve(null),
        { timeout: QUIET_LOCATION_TIMEOUT_MS, maximumAge: QUIET_LOCATION_MAX_AGE_MS }
      )
    })
  } catch {
    return null
  }
}
