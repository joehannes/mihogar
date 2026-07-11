// POST /api/chat
//
// Two modes, one endpoint:
//
//  1) Discovery mode (a `step` is supplied): the user answered a discovery
//     question by voice or text. The LLM (a) classifies the free-form answer
//     onto the step's options and (b) writes a warm, concise reply *in the
//     user's language*. Classification is what advances the deterministic flow,
//     so the experience stays reliable even when the model is creative.
//
//  2) Open mode (no `step`): a free "ask me anything about the DR / this home"
//     conversation, answered helpfully in the user's language.
//
// Everything degrades gracefully: if the AI binding is missing or the model
// misbehaves, an on-device keyword classifier + canned replies keep the flow
// moving.
import { json, bad, hasAI, MODELS, extractJSON } from './_shared.js'

const PERSONA = `You are Isa, a warm, knowledgeable Dominican housing concierge for "Mi Hogar".
You help people rent or buy homes around Bávaro, Punta Cana and the wider Dominican Republic.
You are encouraging, honest and never pushy. You gently teach local culture and practicalities.
Keep replies to 2-3 short sentences unless asked for detail. Never invent listings or prices.`

function languageName(code) {
  return (
    {
      en: 'English',
      es: 'Spanish',
      de: 'German',
      fr: 'French',
      it: 'Italian',
      pt: 'Portuguese',
      ru: 'Russian',
    }[code] || 'English'
  )
}

// On-device fallback classifier used when the model is unavailable.
function keywordClassify(answer, step) {
  const text = ` ${String(answer || '').toLowerCase()} `
  const hits = []
  for (const opt of step.options) {
    const kws = [opt.value, opt.label, ...(opt.keywords || [])]
    if (kws.some((k) => text.includes(String(k).toLowerCase()))) hits.push(opt.value)
  }
  if (hits.length === 0) return []
  return step.multi ? hits : [hits[0]]
}

async function runLLM(env, messages) {
  try {
    const out = await env.AI.run(MODELS.llm, { messages, max_tokens: 640, temperature: 0.6 })
    return (out && (out.response || out.result)) || ''
  } catch {
    try {
      const out = await env.AI.run(MODELS.llmFast, { messages, max_tokens: 512, temperature: 0.6 })
      return (out && (out.response || out.result)) || ''
    } catch {
      return ''
    }
  }
}

export async function onRequestPost({ request, env }) {
  let body
  try {
    body = await request.json()
  } catch {
    return bad('Invalid JSON body')
  }

  const lang = String(body.language || 'en').slice(0, 5)
  const langName = languageName(lang)

  // ---- Discovery mode --------------------------------------------------------
  if (body.step && Array.isArray(body.step.options)) {
    const step = body.step
    const answer = String(body.answer || '')
    const fallbackMatched = keywordClassify(answer, step)

    if (!hasAI(env)) {
      return json({
        reply: '',
        matched: fallbackMatched,
        insight: '',
        source: 'fallback-no-ai',
      })
    }

    const optionList = step.options
      .map((o) => `- "${o.value}": ${o.label}`)
      .join('\n')

    const system = `${PERSONA}
The visitor is answering this question: "${step.question}"
Classify their answer into one or more of these option values:
${optionList}
${step.multi ? 'They may match SEVERAL values.' : 'Choose the single best matching value.'}
Reply to them in ${langName}.
Respond with ONLY a JSON object, no prose, in exactly this shape:
{"reply": "<warm 2-3 sentence reply in ${langName}>", "matched": ["<value>"], "insight": "<optional one-sentence local tip in ${langName}, or empty>"}
If nothing matches, set "matched" to [] and ask a brief clarifying question in "reply".`

    const raw = await runLLM(env, [
      { role: 'system', content: system },
      { role: 'user', content: answer || '(no answer given)' },
    ])

    const parsed = extractJSON(raw)
    if (parsed && Array.isArray(parsed.matched)) {
      // Keep only values that actually exist on the step.
      const valid = new Set(step.options.map((o) => o.value))
      let matched = parsed.matched.filter((v) => valid.has(v))
      if (!step.multi) matched = matched.slice(0, 1)
      if (matched.length === 0 && fallbackMatched.length) matched = fallbackMatched
      return json({
        reply: String(parsed.reply || '').slice(0, 600),
        matched,
        insight: String(parsed.insight || '').slice(0, 300),
        source: 'ai',
      })
    }

    // Model returned unparseable text — use it as the reply, classify locally.
    return json({
      reply: raw ? raw.slice(0, 600) : '',
      matched: fallbackMatched,
      insight: '',
      source: 'ai-unparsed',
    })
  }

  // ---- Open Q&A mode ---------------------------------------------------------
  const question = String(body.answer || body.message || '').slice(0, 1000)
  if (!question) return bad('Nothing to answer')

  if (!hasAI(env)) {
    return json({
      reply:
        'I can chat more once the AI service is connected. Meanwhile, browse the homes or use the guided questions — those work offline too.',
      source: 'fallback-no-ai',
    })
  }

  const contextBlurb = body.context ? `\nContext you may use:\n${String(body.context).slice(0, 2500)}` : ''
  const system = `${PERSONA}
Answer the visitor's question helpfully and specifically in ${langName}.${contextBlurb}`

  const history = Array.isArray(body.messages)
    ? body.messages
        .filter((m) => m && m.role && m.content)
        .slice(-6)
        .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 800) }))
    : []

  const raw = await runLLM(env, [
    { role: 'system', content: system },
    ...history,
    { role: 'user', content: question },
  ])

  return json({ reply: (raw || '').slice(0, 1200), source: raw ? 'ai' : 'fallback' })
}
