// POST /api/search  { profile, query?, language?, limit? }
//   → { results: [ { ...listing, _score, _reasons, why } ], source }
//
// Intelligent filtering of the KV catalogue. Ranking is deterministic and free
// (shared matching module); the AI layer only *phrases* a one-line "why this
// fits" for the top results, and can fold a free-text `query` into the profile.
// Falls back to seed data + template explanations when KV/AI are unavailable.
import { json, bad, hasAI, hasKV, MODELS, readAllListings, extractJSON } from './_shared.js'
import { seedListings } from './listings/_seed.js'
import { rankListings, explainFit } from '../../src/lib/matching.js'

function languageName(code) {
  return (
    { en: 'English', es: 'Spanish', de: 'German', fr: 'French', it: 'Italian', pt: 'Portuguese', ru: 'Russian' }[
      code
    ] || 'English'
  )
}

// Very light free-text → profile hints, so a spoken "something cheap near the
// beach for investment" nudges ranking even before the AI weighs in.
function foldQueryIntoProfile(profile, query) {
  const p = { ...profile }
  const t = ` ${String(query || '').toLowerCase()} `
  const vibe = new Set(Array.isArray(p.vibe) ? p.vibe : [])
  if (/beach|ocean|sea|playa|sand/.test(t)) vibe.add('beachfront')
  if (/quiet|calm|peace|nature|green/.test(t)) vibe.add('quiet-nature')
  if (/golf|resort/.test(t)) vibe.add('golf-resort')
  if (/night|social|bar|restaurant|lively/.test(t)) vibe.add('social-nightlife')
  if (/work|remote|wifi|internet|nomad/.test(t)) vibe.add('remote-work')
  if (/safe|gated|secure/.test(t)) vibe.add('gated-community')
  p.vibe = [...vibe]
  if (/invest|rental income|roi|yield/.test(t)) p.intent = p.intent || 'invest'
  if (/rent|alquil/.test(t) && !p.intent) p.intent = 'rent-long'
  if (/buy|purchase|comprar/.test(t) && !p.intent) p.intent = 'buy-home'
  if (/cheap|budget|afford|value/.test(t)) p.budget = p.budget || 'value'
  if (/luxur|beachfront estate|high.?end/.test(t)) p.budget = p.budget || 'luxury'
  return p
}

export async function onRequestPost({ request, env }) {
  let body
  try {
    body = await request.json()
  } catch {
    return bad('Invalid JSON body')
  }

  const language = String(body.language || 'en').slice(0, 5)
  const limit = Math.min(Math.max(Number(body.limit) || 6, 1), 12)
  let profile = body.profile && typeof body.profile === 'object' ? body.profile : {}
  if (body.query) profile = foldQueryIntoProfile(profile, body.query)

  let listings = await readAllListings(env)
  if (!listings || listings.length === 0) listings = seedListings

  const ranked = rankListings(listings, profile, { limit }).filter((l) => l._score > -2)

  // Baseline template explanations (always present).
  let results = ranked.map((l) => ({ ...l, why: explainFit(l, profile) }))

  // Optional AI polish: rewrite the top few "why" lines in the user's language.
  if (hasAI(env) && results.length) {
    const top = results.slice(0, Math.min(4, results.length))
    const compact = top.map((l) => ({
      id: l.id,
      title: l.title,
      type: l.type,
      transaction: l.transaction,
      price: l.price,
      area: l.area,
      beds: l.beds,
      vibe: l.vibe,
      confotur: l.confotur,
      reasons: l._reasons,
    }))
    const langName = languageName(language)
    const system = `You are Isa, a warm Dominican housing concierge.
For each listing, write ONE short, specific sentence in ${langName} explaining why it fits this buyer.
Buyer profile: ${JSON.stringify(profile)}
Respond with ONLY a JSON array like:
[{"id":"<id>","why":"<one sentence in ${langName}>"}]`
    try {
      const out = await env.AI.run(MODELS.llm, {
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: JSON.stringify(compact) },
        ],
        max_tokens: 500,
        temperature: 0.5,
      })
      const parsed = extractJSON((out && out.response) || '')
      if (Array.isArray(parsed)) {
        const byId = new Map(parsed.filter((x) => x && x.id).map((x) => [x.id, String(x.why || '')]))
        results = results.map((l) => (byId.get(l.id) ? { ...l, why: byId.get(l.id) } : l))
      }
    } catch {
      // keep template explanations
    }
  }

  return json({
    results,
    count: results.length,
    profile,
    source: hasKV(env) ? 'kv' : 'seed',
  })
}
