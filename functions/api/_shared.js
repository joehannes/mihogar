// Shared helpers for every /api/* Pages Function.
// Files prefixed with "_" are treated as modules, not routes.

export const KEY_PREFIX = 'listing:'
export const I18N_PREFIX = 'i18n:'

// --- Model choices (all on the Workers AI free tier) --------------------------
export const MODELS = {
  // Multilingual instruct LLM — concierge dialogue + intelligent KV ranking.
  llm: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  // Smaller/faster fallback if the big model is busy.
  llmFast: '@cf/meta/llama-3.1-8b-instruct',
  // Speech-to-text (multilingual) for browsers without the Web Speech API.
  stt: '@cf/openai/whisper-large-v3-turbo',
  // Machine translation for the static UI dictionary.
  translate: '@cf/meta/m2m100-1.2b',
}

// --- HTTP helpers -------------------------------------------------------------
export function json(data, init = {}) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...(init.headers || {}),
    },
  })
}

export function bad(message, status = 400) {
  return json({ error: message }, { status })
}

export function hasAI(env) {
  return !!(env && env.AI && typeof env.AI.run === 'function')
}

export function hasKV(env) {
  return !!(env && env.LISTINGS && typeof env.LISTINGS.get === 'function')
}

// --- Admin auth ---------------------------------------------------------------
// A stateless bearer token = HMAC(secret = ADMIN_PASSWORD, "mihogar-admin").
// The client only obtains it by proving it knows the password, and the server
// re-derives + compares it on each write — no session store required, and the
// raw password never has to be re-sent or stored client-side.
async function hmacHex(secret, message) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function adminPassword(env) {
  return (env && env.ADMIN_PASSWORD) || 'mario_housing'
}

export async function makeToken(env) {
  return hmacHex(adminPassword(env), 'mihogar-admin')
}

export async function requireAdmin(request, env) {
  const auth = request.headers.get('authorization') || ''
  const token = auth.replace(/^Bearer\s+/i, '').trim()
  if (!token) return false
  const expected = await makeToken(env)
  // constant-ish time compare
  if (token.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < token.length; i++) diff |= token.charCodeAt(i) ^ expected.charCodeAt(i)
  return diff === 0
}

// --- Listings storage ---------------------------------------------------------
export async function readAllListings(env) {
  if (!hasKV(env)) return null // signal: caller should use seed data
  const list = await env.LISTINGS.list({ prefix: KEY_PREFIX })
  const items = await Promise.all(
    list.keys.map((k) => env.LISTINGS.get(k.name, { type: 'json' })),
  )
  return items.filter(Boolean)
}

export async function readListing(env, id) {
  if (!hasKV(env)) return null
  return env.LISTINGS.get(KEY_PREFIX + id, { type: 'json' })
}

export async function writeListing(env, listing) {
  await env.LISTINGS.put(KEY_PREFIX + listing.id, JSON.stringify(listing))
}

export async function deleteListing(env, id) {
  await env.LISTINGS.delete(KEY_PREFIX + id)
}

export function slugify(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

// Extract the first JSON object/array from an LLM response, tolerating prose,
// code fences and trailing commentary.
export function extractJSON(text) {
  if (!text) return null
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidate = fenced ? fenced[1] : text
  const start = candidate.search(/[[{]/)
  if (start === -1) return null
  // Walk to the matching bracket.
  const open = candidate[start]
  const close = open === '{' ? '}' : ']'
  let depth = 0
  let inStr = false
  let esc = false
  for (let i = start; i < candidate.length; i++) {
    const c = candidate[i]
    if (inStr) {
      if (esc) esc = false
      else if (c === '\\') esc = true
      else if (c === '"') inStr = false
    } else if (c === '"') inStr = true
    else if (c === open) depth++
    else if (c === close) {
      depth--
      if (depth === 0) {
        try {
          return JSON.parse(candidate.slice(start, i + 1))
        } catch {
          return null
        }
      }
    }
  }
  return null
}
