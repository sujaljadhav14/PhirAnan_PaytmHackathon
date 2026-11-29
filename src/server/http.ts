import 'server-only'
import { NextResponse } from 'next/server'
import { ZodError, type ZodType } from 'zod'
import { DbNotConfiguredError } from './db/client'

/** Error with an API code; serialised as { error, message } (ARCHITECTURE.md §6). */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message)
  }
}

export function json<T>(body: T, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

/** Wrap a route handler: turns thrown errors into JSON. Never logs bodies, tokens or phones. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args)
    } catch (err) {
      if (err instanceof ApiError) return json({ error: err.code, message: err.message }, err.status)
      if (err instanceof ZodError) {
        return json({ error: 'invalid_request', message: err.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') }, 400)
      }
      if (err instanceof DbNotConfiguredError) {
        return json({ error: 'db_not_configured', message: 'The database is not configured yet (DATABASE_URL).' }, 503)
      }
      // Log only the error class and message, never request data.
      console.error('[api] unexpected error:', err instanceof Error ? `${err.name}: ${err.message}` : 'unknown')
      return json({ error: 'server_error', message: 'Something went wrong. Please try again.' }, 500)
    }
  }
}

export async function readBody<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    throw new ApiError(400, 'invalid_json', 'The request body must be JSON.')
  }
  return schema.parse(raw)
}
