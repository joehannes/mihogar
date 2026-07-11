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
