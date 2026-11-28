import 'server-only'
import { timingSafeEqual } from 'node:crypto'
import { env } from './env'
import { ApiError } from './http'

/** Dev routes need header x-dev-token = DEV_TOKEN. With DEV_TOKEN unset they do not exist (404). */
export function requireDevToken(req: Request): void {
  const expected = env.DEV_TOKEN
  if (!expected) throw new ApiError(404, 'not_found', 'Not found.')
  const given = req.headers.get('x-dev-token') ?? ''
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new ApiError(401, 'dev_token_invalid', 'Dev token missing or wrong.')
}
