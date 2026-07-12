// Thin wrappers over the /api/* Pages Functions. Every call is written to fail
// soft: when the Functions runtime isn't present (e.g. plain `vite dev`) or the
// network hiccups, callers fall back to local seed data / browser-only voice so
// the app keeps working.

async function post(path, body, { token } = {}) {
  const res = await fetch(path, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || res.statusText), { status: res.status })
  return data
}

export async function fetchListings() {
  const res = await fetch('/api/listings')
  if (!res.ok) throw new Error('listings failed')
  return res.json()
}

export async function fetchListing(id) {
  const res = await fetch(`/api/listings/${encodeURIComponent(id)}`)
  if (!res.ok) throw new Error('listing failed')
  return res.json()
}

export const adminLogin = (password) => post('/api/admin/login', { password })

export const createListing = (token, listing) => post('/api/listings', listing, { token })

export async function updateListing(token, id, listing) {
  const res = await fetch(`/api/listings/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify(listing),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'update failed')
  return data
}

export async function removeListing(token, id) {
  const res = await fetch(`/api/listings/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { authorization: `Bearer ${token}` },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'delete failed')
  return data
}

export const seedDemoData = (token) => post('/api/listings?seed=1', {}, { token })

// --- Cloudinary photo uploads (Admin) ------------------------------------
// The server signs the request (/api/upload-sign keeps the secret private);
// the browser then uploads the file directly to Cloudinary and receives the
// final CDN URL — already tuned with f_auto,q_auto for delivery.
export const signUpload = (token) => post('/api/upload-sign', {}, { token })

export async function uploadImage(token, file) {
  const sig = await signUpload(token)
  const form = new FormData()
  form.append('file', file)
  form.append('api_key', sig.apiKey)
  form.append('timestamp', String(sig.timestamp))
  form.append('folder', sig.folder)
  form.append('signature', sig.signature)
  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, {
    method: 'POST',
    body: form,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.public_id) {
    throw new Error(data?.error?.message || 'Image upload failed')
  }
  return `https://res.cloudinary.com/${sig.cloudName}/image/upload/f_auto,q_auto,w_1200/${data.public_id}`
}

export const translateDict = (target, dict) => post('/api/translate', { target, dict })

export const conciergeChat = (payload) => post('/api/chat', payload)

export const conciergeSearch = (payload) => post('/api/search', payload)

export async function transcribe(blob) {
  const res = await fetch('/api/stt', {
    method: 'POST',
    headers: { 'content-type': blob.type || 'application/octet-stream' },
    body: blob,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'stt failed')
  return data
}
