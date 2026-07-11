// Presentation helpers shared across the listing UI.

export function formatPrice(listing) {
  const n = Number(listing?.price || 0)
  const money = n.toLocaleString('en-US', { maximumFractionDigits: 0 })
  const cur = listing?.currency === 'DOP' ? 'RD$' : '$'
  return `${cur}${money}`
}

export function priceSuffix(listing, monthLabel = '/mo') {
  return listing?.transaction === 'rent' ? monthLabel : ''
}

export const typeEmoji = {
  villa: '🏡',
  condo: '🏢',
  apartment: '🏬',
  house: '🏠',
  penthouse: '🌆',
  lot: '🌴',
}

export function typeLabel(type) {
  return (type || 'home').charAt(0).toUpperCase() + (type || 'home').slice(1)
}

// Deterministic hue from a string, for pleasant, stable gradient placeholders.
export function hashHue(str) {
  let h = 0
  const s = String(str || 'mihogar')
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360
  return h
}
