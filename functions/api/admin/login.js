// POST /api/admin/login  { password }  → { ok, token }
// The token is a stateless HMAC derived from the configured password; the
// client stores it and sends it as `Authorization: Bearer <token>` on writes.
import { json, bad, adminPassword, makeToken } from '../_shared.js'

export async function onRequestPost({ request, env }) {
  let body
  try {
    body = await request.json()
  } catch {
    return bad('Invalid JSON body')
  }
  const supplied = (body && body.password) || ''
  if (supplied !== adminPassword(env)) {
    // Small, deliberate delay to blunt brute force.
    await new Promise((r) => setTimeout(r, 400))
    return bad('Wrong password', 401)
  }
  const token = await makeToken(env)
  return json({ ok: true, token })
}
