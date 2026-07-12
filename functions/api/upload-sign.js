// POST /api/upload-sign  (admin bearer token required)
// → { cloudName, apiKey, timestamp, folder, signature }
//
// Issues a short-lived Cloudinary upload signature so the Admin console can
// upload photos straight from the browser to Cloudinary — the API secret
// never leaves the server. Configure three environment variables on the Pages
// project (Settings → Environment variables), or in .dev.vars locally:
//
//   CLOUDINARY_CLOUD_NAME  e.g. dkxlhxpe4
//   CLOUDINARY_API_KEY     from the Cloudinary dashboard
//   CLOUDINARY_API_SECRET  from the Cloudinary dashboard (keep secret!)
import { json, bad, requireAdmin } from './_shared.js'

const FOLDER = 'mihogar/uploads'

async function sha1Hex(s) {
  const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function onRequestPost({ request, env }) {
  if (!(await requireAdmin(request, env))) return bad('Unauthorized', 401)

  const cloudName = env.CLOUDINARY_CLOUD_NAME
  const apiKey = env.CLOUDINARY_API_KEY
  const apiSecret = env.CLOUDINARY_API_SECRET
  if (!cloudName || !apiKey || !apiSecret) {
    return bad('Cloudinary is not configured — set CLOUDINARY_CLOUD_NAME / _API_KEY / _API_SECRET', 501)
  }

  const timestamp = Math.floor(Date.now() / 1000)
  // Cloudinary signs the alphabetically-sorted params (excluding file/api_key).
  const signature = await sha1Hex(`folder=${FOLDER}&timestamp=${timestamp}${apiSecret}`)

  return json({ cloudName, apiKey, timestamp, folder: FOLDER, signature })
}
