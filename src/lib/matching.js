// Deterministic, explainable matching between a ClientProfile and a listing.
// Pure functions — shared by the client (instant, offline-capable ranking) and
// by the /api/search Function (so server and client never disagree). The AI
// layer sits *on top* of this to phrase the "why", never underneath it, so
// results are always sensible even with zero neurons spent.

const BUDGET_ORDER = ['value', 'mid', 'premium', 'luxury']

export function scoreListing(listing, profile = {}) {
  let score = 0
  const reasons = []

  // Intent / transaction alignment ------------------------------------------
  const intent = profile.intent
  if (intent) {
    if (Array.isArray(listing.intentFit) && listing.intentFit.includes(intent)) {
      score += 3
    }
    const wantsRent = intent === 'rent-long' || intent === 'rent-vacation'
    const wantsBuy = intent === 'buy-home' || intent === 'invest'
    if (wantsRent && listing.transaction === 'rent') {
      score += 3
      reasons.push('available to rent')
    } else if (wantsBuy && listing.transaction === 'sale') {
      score += 3
      reasons.push('for sale')
    } else if ((wantsRent && listing.transaction === 'sale') || (wantsBuy && listing.transaction === 'rent')) {
      score -= 4 // strong signal it's the wrong kind of deal
    }
  }

  // Budget tier proximity ----------------------------------------------------
  if (profile.budget && listing.budgetTier) {
    const a = BUDGET_ORDER.indexOf(profile.budget)
    const b = BUDGET_ORDER.indexOf(listing.budgetTier)
    if (a >= 0 && b >= 0) {
      const d = Math.abs(a - b)
      if (d === 0) {
        score += 3
        reasons.push('in your budget')
      } else if (d === 1) {
        score += 1
      } else {
        score -= 1
      }
    }
  }

  // Household fit ------------------------------------------------------------
  if (profile.household && Array.isArray(listing.household) && listing.household.includes(profile.household)) {
    score += 2
    reasons.push('suits your household')
  }

  // Lifestyle vibe overlap ---------------------------------------------------
  const vibes = Array.isArray(profile.vibe) ? profile.vibe : []
  const listingVibes = Array.isArray(listing.vibe) ? listing.vibe : []
  const shared = vibes.filter((v) => listingVibes.includes(v))
  if (shared.length) {
    score += shared.length * 1.5
    reasons.push('matches your lifestyle')
  }

  // Investor + CONFOTUR bonus ------------------------------------------------
  if (intent === 'invest' && listing.confotur) {
    score += 1.5
    reasons.push('CONFOTUR tax benefits')
  }
  // Remote workers love an inverter + wifi.
  if (vibes.includes('remote-work') && listing.inverter) {
    score += 0.5
  }

  if (listing.featured) score += 0.4

  return { score, reasons: [...new Set(reasons)] }
}

export function rankListings(listings, profile = {}, { limit = 6 } = {}) {
  const scored = listings.map((l) => {
    const { score, reasons } = scoreListing(l, profile)
    return { ...l, _score: score, _reasons: reasons }
  })
  scored.sort((a, b) => b._score - a._score)
  return typeof limit === 'number' ? scored.slice(0, limit) : scored
}

// A friendly, template-based "why this fits you" — the safe baseline the AI can
// improve upon but never needs to.
export function explainFit(listing, profile = {}) {
  const bits = []
  const intent = profile.intent
  if (intent === 'invest' && listing.confotur) bits.push('its CONFOTUR status means real tax relief on your investment')
  if ((intent === 'rent-long' || intent === 'rent-vacation') && listing.transaction === 'rent') bits.push("it's ready to rent")
  if ((intent === 'buy-home' || intent === 'invest') && listing.transaction === 'sale') bits.push("it's for sale and titled")

  const vibes = Array.isArray(profile.vibe) ? profile.vibe : []
  const listingVibes = Array.isArray(listing.vibe) ? listing.vibe : []
  if (vibes.includes('beachfront') && listingVibes.includes('beachfront')) bits.push('you can walk to the sand')
  if (vibes.includes('gated-community') && listingVibes.includes('gated-community')) bits.push("it's inside a secure gated community")
  if (vibes.includes('remote-work') && listing.inverter) bits.push('the inverter keeps your video calls alive')
  if (vibes.includes('golf-resort') && listingVibes.includes('golf-resort')) bits.push("it's on a golf/resort community")
  if (vibes.includes('quiet-nature') && listingVibes.includes('quiet-nature')) bits.push("it's calm and green")

  if (profile.household === 'family' && (listing.beds || 0) >= 3) bits.push('there’s room for the family')

  if (!bits.length) return 'It lines up well with what you told me you’re looking for.'
  const shown = bits.slice(0, 3)
  const last = shown.pop()
  return `Because ${shown.length ? shown.join(', ') + ' and ' : ''}${last}.`
}
