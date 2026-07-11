// POST /api/stt   (body: raw audio bytes, e.g. audio/webm from MediaRecorder)
//   → { text }
//
// Speech-to-text via Workers AI Whisper. This is the fallback path for browsers
// without the Web Speech API (notably desktop Firefox and some iOS setups). The
// client prefers on-device recognition when available and only posts audio here
// when it must.
import { json, bad, hasAI, MODELS } from './_shared.js'

export async function onRequestPost({ request, env }) {
  if (!hasAI(env)) return bad('Speech recognition is not available (AI binding missing)', 503)
  const buf = await request.arrayBuffer()
  if (!buf || buf.byteLength === 0) return bad('Empty audio')
  if (buf.byteLength > 12 * 1024 * 1024) return bad('Audio too large', 413)

  const audio = [...new Uint8Array(buf)]
  try {
    const out = await env.AI.run(MODELS.stt, { audio })
    const text = (out && (out.text || out.transcription)) || ''
    return json({ text: text.trim() })
  } catch (err) {
    return bad('Transcription failed: ' + (err && err.message ? err.message : 'unknown'), 502)
  }
}
