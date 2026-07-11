// GET    /api/listings/:id   → one listing (KV, or seed fallback)
// PUT    /api/listings/:id   → update (admin only)
// DELETE /api/listings/:id   → remove (admin only)
import {
  json,
  bad,
  hasKV,
  readListing,
  writeListing,
  deleteListing,
  requireAdmin,
} from '../_shared.js'
import { seedListings } from './_seed.js'

export async function onRequestGet({ env, params }) {
  const id = params.id
  let listing = await readListing(env, id)
  if (!listing) listing = seedListings.find((l) => l.id === id) || null
  if (!listing) return bad('Not found', 404)
  return json({ listing })
}

export async function onRequestPut({ request, env, params }) {
  if (!(await requireAdmin(request, env))) return bad('Unauthorized', 401)
  if (!hasKV(env)) return bad('KV namespace not configured', 503)
  let body
  try {
    body = await request.json()
  } catch {
    return bad('Invalid JSON body')
  }
  const existing = (await readListing(env, params.id)) || {}
  const merged = {
    ...existing,
    ...body,
    id: params.id,
    period: body.transaction === 'rent' ? 'month' : null,
    updatedAt: new Date().toISOString(),
    createdAt: existing.createdAt || body.createdAt || new Date().toISOString(),
  }
  await writeListing(env, merged)
  return json({ ok: true, listing: merged })
}

export async function onRequestDelete({ request, env, params }) {
  if (!(await requireAdmin(request, env))) return bad('Unauthorized', 401)
  if (!hasKV(env)) return bad('KV namespace not configured', 503)
  await deleteListing(env, params.id)
  return json({ ok: true, deleted: params.id })
}
