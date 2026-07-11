// POST /api/translate  { target, dict: { key: englishText } }
//   → { target, dict: { key: translatedText } }
//
// Translates the static UI dictionary into the target language with Workers AI
// (m2m100) and caches the whole dictionary per-language in KV. First switch to
// a language costs a handful of neurons; every visitor after that is served
// instantly from KV for free. If AI/KV are unavailable it degrades gracefully
// by returning the English source, so the UI never breaks.
import { json, bad, hasAI, hasKV, MODELS, I18N_PREFIX } from './_shared.js'

const SUPPORTED = ['en', 'es', 'de', 'fr', 'it', 'pt', 'ru']

async function translateOne(env, text, target) {
  try {
    const out = await env.AI.run(MODELS.translate, {
      text,
      source_lang: 'en',
      target_lang: target,
    })
    return (out && (out.translated_text || out.result)) || text
  } catch {
    return text
  }
}

// Translate an array of texts with bounded parallelism.
async function translateBatch(env, texts, target) {
  const results = new Array(texts.length)
  const CONCURRENCY = 8
  let cursor = 0
  async function worker() {
    while (cursor < texts.length) {
      const i = cursor++
      results[i] = await translateOne(env, texts[i], target)
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, texts.length) }, worker))
  return results
}

export async function onRequestPost({ request, env }) {
  let body
  try {
    body = await request.json()
  } catch {
    return bad('Invalid JSON body')
  }
  const target = String(body.target || 'en').slice(0, 5)
  const dict = body.dict && typeof body.dict === 'object' ? body.dict : {}

  // English or unsupported → passthrough.
  if (target === 'en' || !SUPPORTED.includes(target)) {
    return json({ target, dict, source: 'passthrough' })
  }

  // Load any cached translations for this language.
  let cache = {}
  if (hasKV(env)) {
    const cached = await env.LISTINGS.get(I18N_PREFIX + target, { type: 'json' })
    if (cached && typeof cached === 'object') cache = cached
  }

  const keys = Object.keys(dict)
  const missing = keys.filter((k) => !(k in cache))

  if (missing.length && hasAI(env)) {
    const translated = await translateBatch(
      env,
      missing.map((k) => dict[k]),
      target,
    )
    missing.forEach((k, i) => {
      cache[k] = translated[i]
    })
    if (hasKV(env)) {
      // Persist the merged dictionary for the next visitor.
      await env.LISTINGS.put(I18N_PREFIX + target, JSON.stringify(cache))
    }
  }

  // Compose the response: cached/translated where available, English otherwise.
  const outDict = {}
  for (const k of keys) outDict[k] = cache[k] || dict[k]

  const source = missing.length === 0 ? 'cache' : hasAI(env) ? 'translated' : 'passthrough'
  return json({ target, dict: outDict, source })
}
