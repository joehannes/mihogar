// The Discovery Schema is the patternized, semi-intelligent assessment the AI
// concierge conducts. It is deliberately deterministic in *structure* (so the
// experience is reliable and every user reaches a real result) while the AI
// interprets each free-form voice/text answer, maps it onto the options, and
// personalizes the reply.
//
// Every option carries:
//   value    — canonical value stored on the ClientProfile
//   label    — the button / spoken label
//   emoji    — a friendly visual anchor (great for glanceable mobile UX)
//   keywords — used for on-device fallback classification when AI is offline
//   nugget   — a short, distinctive cultural / practical insight surfaced when
//              chosen, so the user learns about the DR *while* deciding.
//
// The `field` on each step is the ClientProfile key it fills. `multi: true`
// steps collect an array.

export const discoverySchema = [
  {
    id: 'intent',
    field: 'intent',
    icon: 'compass',
    question: 'What brings you to the Dominican Republic?',
    subtitle: 'Are you looking to rent, to buy a home, or to invest?',
    options: [
      {
        value: 'rent-long',
        label: 'Rent — to live here',
        emoji: '🔑',
        keywords: ['rent', 'renting', 'long term', 'live', 'lease', 'alquiler', 'alquilar', 'monthly'],
        nugget:
          'Long-term rentals here are usually quoted per month and often come unfurnished. Contracts are commonly a year; landlords typically ask for one to two months deposit. Many owners quote in US dollars near the tourist zones.',
      },
      {
        value: 'rent-vacation',
        label: 'Rent — a vacation stay',
        emoji: '🏝️',
        keywords: ['vacation', 'holiday', 'short', 'airbnb', 'week', 'season', 'winter', 'snowbird'],
        nugget:
          'Bávaro and Punta Cana are built for seasonal living. Furnished short-term villas and condos are plentiful, and many snowbirds return to the same gated community every winter.',
      },
      {
        value: 'buy-home',
        label: 'Buy — a home to live in',
        emoji: '🏡',
        keywords: ['buy', 'purchase', 'own', 'home', 'comprar', 'buying', 'forever'],
        nugget:
          'Good news: foreigners can own titled, freehold property in the DR with the same rights as citizens — no special permit needed. The key is a clean "título" and a proper "Deslinde" (surveyed boundaries). Always use your own independent attorney, never only the seller’s.',
      },
      {
        value: 'invest',
        label: 'Invest — for return',
        emoji: '📈',
        keywords: ['invest', 'investment', 'roi', 'rental income', 'return', 'yield', 'flip', 'portfolio'],
        nugget:
          'Tourist-zone projects registered under CONFOTUR can grant buyers years of exemption from the 3% transfer tax and annual property tax — a real edge for Bávaro rentals. Verify the project’s CONFOTUR status in writing before you commit.',
      },
    ],
  },
  {
    id: 'household',
    field: 'household',
    icon: 'users',
    question: 'Who is this home for?',
    subtitle: 'This shapes size, layout and neighbourhood.',
    options: [
      {
        value: 'solo',
        label: 'Just me',
        emoji: '🧍',
        keywords: ['me', 'myself', 'solo', 'single', 'alone', 'one'],
        nugget:
          'Solo movers often love the gated "residenciales" — security, a shared pool and instant neighbours. A one-bed condo near the beach can be surprisingly affordable off-season.',
      },
      {
        value: 'couple',
        label: 'My partner & I',
        emoji: '💑',
        keywords: ['couple', 'partner', 'wife', 'husband', 'two', 'spouse', 'girlfriend', 'boyfriend'],
        nugget:
          'Couples frequently choose a two-bed condo: one bedroom becomes the guest room for the friends and family who *will* visit once they hear you live in paradise.',
      },
      {
        value: 'family',
        label: 'My family (with kids)',
        emoji: '👨‍👩‍👧‍👦',
        keywords: ['family', 'kids', 'children', 'child', 'baby', 'school', 'daughter', 'son'],
        nugget:
          'For families, proximity to an international or bilingual school matters. Punta Cana has several well-regarded ones. Gated communities with playgrounds and green space are the usual pick.',
      },
      {
        value: 'retiree',
        label: 'Retirement / slower pace',
        emoji: '🌅',
        keywords: ['retire', 'retirement', 'pension', 'slow', 'quiet', 'older', 'golden'],
        nugget:
          'The DR offers a pensionado residency track for retirees with a qualifying monthly pension — a smoother path to legal residency and, eventually, local healthcare access.',
      },
    ],
  },
  {
    id: 'budget',
    field: 'budget',
    icon: 'wallet',
    question: 'What budget feels comfortable?',
    subtitle: 'A ballpark is fine — we’ll refine together. Prices are typically in US dollars.',
    options: [
      {
        value: 'value',
        label: 'Under $1,000/mo · Under $120k',
        emoji: '🌱',
        keywords: ['cheap', 'budget', 'affordable', 'low', 'under', 'small', 'starter', 'value'],
        nugget:
          'At the value end you’ll find bright one-bed condos slightly inland from the beach. Factor in "mantenimiento" (HOA fees) and that many blocks rely on an inverter/battery for the occasional power cut.',
      },
      {
        value: 'mid',
        label: '$1,000–2,500/mo · $120k–300k',
        emoji: '🌤️',
        keywords: ['mid', 'medium', 'moderate', 'middle', 'comfortable', 'average'],
        nugget:
          'This is the sweet spot near Bávaro: two-bed condos in established gated communities with a pool, walkable to the beach and to Downtown Punta Cana for shopping and dining.',
      },
      {
        value: 'premium',
        label: '$2,500–5,000/mo · $300k–700k',
        emoji: '🌴',
        keywords: ['premium', 'high', 'luxury lite', 'nicer', 'upscale', 'spacious', 'villa'],
        nugget:
          'Here you enter villa territory or golf-community condos with resort amenities. Ask whether utilities like water and generator fuel are shared or metered per unit — it varies by project.',
      },
      {
        value: 'luxury',
        label: 'Sky’s the limit',
        emoji: '💎',
        keywords: ['luxury', 'high end', 'no limit', 'best', 'beachfront', 'expensive', 'exclusive', 'top'],
        nugget:
          'Beachfront and marina estates in enclaves like Cap Cana or Punta Cana Village command premium prices — often with private beach access, concierge and 24/7 security. Titles and CONFOTUR status still deserve the same scrutiny.',
      },
    ],
  },
  {
    id: 'vibe',
    field: 'vibe',
    icon: 'sparkles',
    multi: true,
    question: 'What kind of life do you picture?',
    subtitle: 'Pick as many as feel right — say them out loud or tap.',
    options: [
      {
        value: 'beachfront',
        label: 'Steps from the sand',
        emoji: '🏖️',
        keywords: ['beach', 'beachfront', 'ocean', 'sea', 'sand', 'waterfront', 'playa'],
        nugget:
          'True beachfront is a small, prized slice of the market. A short walk to the beach ("a pasos de la playa") gets you most of the magic at a friendlier price and less salt-air wear on the building.',
      },
      {
        value: 'golf-resort',
        label: 'Golf & resort amenities',
        emoji: '⛳',
        keywords: ['golf', 'resort', 'amenities', 'spa', 'club', 'tennis', 'pickleball'],
        nugget:
          'Punta Cana is a golf capital — think Punta Espada and Corales. Golf-community homes bundle security and amenities, but confirm whether club membership is included or billed separately.',
      },
      {
        value: 'gated-community',
        label: 'Safe & gated',
        emoji: '🛡️',
        keywords: ['gated', 'secure', 'security', 'safe', 'community', 'residencial', 'guard'],
        nugget:
          'Gated "residenciales" are the default for most expats — controlled access, shared maintenance and a built-in community. It’s the single biggest driver of day-to-day peace of mind here.',
      },
      {
        value: 'local-authentic',
        label: 'Authentic local life',
        emoji: '🍹',
        keywords: ['local', 'authentic', 'culture', 'real', 'town', 'village', 'community', 'dominican'],
        nugget:
          'Living closer to local barrios like Verón or Friusa means better prices, a real neighbourhood feel and the best "comida criolla". A little Spanish goes a very long way — and Dominicans are famously warm to those who try.',
      },
      {
        value: 'quiet-nature',
        label: 'Quiet & green',
        emoji: '🌿',
        keywords: ['quiet', 'nature', 'calm', 'peaceful', 'green', 'privacy', 'private', 'serene'],
        nugget:
          'If you crave calm, look slightly north (Uvero Alto, Macao) or inland. You trade some walkability for space, birdsong and darker, star-filled skies.',
      },
      {
        value: 'social-nightlife',
        label: 'Lively & social',
        emoji: '🎶',
        keywords: ['nightlife', 'social', 'bars', 'restaurants', 'lively', 'party', 'fun', 'vibrant'],
        nugget:
          'Downtown Punta Cana, Los Corales and the Cortecito beach strip pack the restaurants, beach bars and live merengue/bachata. Being walkable to it all is a genuine lifestyle upgrade — and helps short-term rental income.',
      },
      {
        value: 'remote-work',
        label: 'Work remotely',
        emoji: '💻',
        keywords: ['remote', 'work', 'digital nomad', 'wifi', 'internet', 'office', 'zoom', 'laptop'],
        nugget:
          'Fibre internet is widely available in Punta Cana/Bávaro and generally solid. Pros still keep a backup: a mobile data plan and, ideally, a home on an inverter so a brief outage never drops your call.',
      },
    ],
  },
  {
    id: 'experience',
    field: 'experience',
    icon: 'globe',
    question: 'How well do you know the DR?',
    subtitle: 'So I can pitch this at the right level for you.',
    options: [
      {
        value: 'first',
        label: 'First time here',
        emoji: '🌟',
        keywords: ['first', 'new', 'never', 'beginner', 'stranger', 'unfamiliar'],
        nugget:
          'Welcome! Two quick primers: the currency is the Dominican peso (RD$), though property is often priced in USD; and June–November is hurricane season — well-built modern blocks handle it well, but it’s worth understanding before you sign.',
      },
      {
        value: 'visited',
        label: 'I’ve visited before',
        emoji: '✈️',
        keywords: ['visited', 'been', 'holiday', 'vacation', 'before', 'tourist', 'stayed'],
        nugget:
          'You know the beaches — living here adds the practical layer: "planta" or inverter for power, "cisterna/tinaco" water tanks, HOA fees, and choosing a good "abogado" (lawyer) and property manager.',
      },
      {
        value: 'living',
        label: 'I already live here',
        emoji: '🏠',
        keywords: ['live', 'living', 'resident', 'already', 'expat', 'here', 'local'],
        nugget:
          'Then you know the drill — let’s skip the basics and focus on the numbers, the title status, and finding the specific fit. I can filter hard on your must-haves.',
      },
    ],
  },
  {
    id: 'finance',
    field: 'finance',
    icon: 'shield',
    question: 'How are you thinking about the money side?',
    subtitle: 'No wrong answer — it just tells me what to prepare you for.',
    options: [
      {
        value: 'cash',
        label: 'Cash / already funded',
        emoji: '💵',
        keywords: ['cash', 'funded', 'ready', 'liquid', 'savings', 'outright'],
        nugget:
          'Cash buyers move fast here. Budget ~3% transfer tax (waived under CONFOTUR), legal fees around 1–1.5%, and set aside a little for the "Deslinde"/title verification your lawyer will run.',
      },
      {
        value: 'financing',
        label: 'I’ll need financing',
        emoji: '🏦',
        keywords: ['finance', 'financing', 'mortgage', 'loan', 'credit', 'bank', 'payments'],
        nugget:
          'Local mortgages for non-residents exist but come with higher rates and larger down payments than you may be used to. Many buyers instead use developer payment plans on new builds, or finance from home. Worth planning early.',
      },
      {
        value: 'guidance',
        label: 'I’d like guidance',
        emoji: '🧭',
        keywords: ['guidance', 'help', 'advice', 'unsure', 'learn', 'explain', 'guide', 'dont know'],
        nugget:
          'Perfect — that’s exactly what I’m for. The essential team is an independent bilingual attorney and a reputable agent/manager. I’ll flag the costs and steps as we go so nothing is a surprise.',
      },
    ],
  },
]

// Fields we ask about in the flow (used to compute progress + summaries).
export const profileFields = discoverySchema.map((s) => s.field)

// A short human label for each profile value, used in the summary card.
export function labelForValue(field, value) {
  const step = discoverySchema.find((s) => s.field === field)
  if (!step) return value
  const opt = step.options.find((o) => o.value === value)
  return opt ? opt.label : value
}
