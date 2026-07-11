// GET  /api/listings          → all listings (falls back to seed data if KV empty)
// POST /api/listings          → create/replace a listing (admin only)
// POST /api/listings?seed=1    → bulk-load the demo catalogue into KV (admin only)
import {
  json,
  bad,
  hasKV,
  readAllListings,
  writeListing,
  requireAdmin,
  slugify,
} from '../_shared.js'
import { seedListings } from './_seed.js'

export async function onRequestGet({ env }) {
  let items = await readAllListings(env)
  let source = 'kv'
  if (items === null) {
    items = seedListings
    source = 'seed-no-kv'
  } else if (items.length === 0) {
    items = seedListings
    source = 'seed-empty'
  }
  items = [...items].sort((a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || '')),
  )
  return json({ listings: items, count: items.length, source })
}

export async function onRequestPost({ request, env }) {
  if (!(await requireAdmin(request, env))) return bad('Unauthorized', 401)
  if (!hasKV(env)) return bad('KV namespace not configured', 503)

  const url = new URL(request.url)
  if (url.searchParams.get('seed') === '1') {
    await Promise.all(seedListings.map((l) => writeListing(env, l)))
    return json({ ok: true, seeded: seedListings.length })
  }

  let body
  try {
    body = await request.json()
  } catch {
    return bad('Invalid JSON body')
  }
  if (!body || !body.title) return bad('A title is required')

  const now = new Date().toISOString()
  const listing = {
    id: body.id || `${slugify(body.title)}-${Math.random().toString(36).slice(2, 6)}`,
    title: String(body.title),
    type: body.type || 'condo',
    transaction: body.transaction === 'rent' ? 'rent' : 'sale',
    price: Number(body.price) || 0,
    currency: body.currency || 'USD',
    period: body.transaction === 'rent' ? 'month' : null,
    location: body.location || '',
    area: body.area || 'bavaro',
    beds: Number(body.beds) || 0,
    baths: Number(body.baths) || 0,
    sizeM2: Number(body.sizeM2) || 0,
    lotM2: Number(body.lotM2) || 0,
    amenities: Array.isArray(body.amenities) ? body.amenities : [],
    vibe: Array.isArray(body.vibe) ? body.vibe : [],
    intentFit: Array.isArray(body.intentFit) ? body.intentFit : [],
    household: Array.isArray(body.household) ? body.household : [],
    budgetTier: body.budgetTier || 'mid',
    confotur: !!body.confotur,
    inverter: !!body.inverter,
    featured: !!body.featured,
    description: body.description || '',
    images: Array.isArray(body.images) ? body.images.filter(Boolean) : [],
    createdAt: body.createdAt || now,
    updatedAt: now,
  }
  await writeListing(env, listing)
  return json({ ok: true, listing })
}
