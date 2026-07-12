// UI is authored in English. When a visitor picks another language, the
// AppContext batches these strings to /api/translate (Workers AI m2m100),
// caches the result in localStorage, and swaps them in — realtime, free,
// on-device-cached. The AI concierge replies are generated directly in the
// chosen language by the multilingual LLM, so they need no separate pass.

export const languages = [
  { code: 'en', label: 'English', flag: '🇬🇧', speech: 'en-US' },
  { code: 'es', label: 'Español', flag: '🇩🇴', speech: 'es-DO' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪', speech: 'de-DE' },
  { code: 'fr', label: 'Français', flag: '🇫🇷', speech: 'fr-FR' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹', speech: 'it-IT' },
  { code: 'pt', label: 'Português', flag: '🇵🇹', speech: 'pt-PT' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺', speech: 'ru-RU' },
]

export const strings = {
  'nav.home': 'Home',
  'nav.concierge': 'AI Concierge',
  'nav.browse': 'Browse homes',
  'nav.culture': 'Life in the DR',
  'nav.admin': 'Admin',

  'hero.kicker': 'Your home in the Dominican Republic',
  'hero.title': 'Find where your Caribbean life begins.',
  'hero.subtitle':
    'Rentals, villas, houses and apartments around Bávaro, Punta Cana and beyond — guided by a voice-first AI concierge who helps you choose, and teaches you the culture along the way.',
  'hero.cta.talk': 'Talk to the concierge',
  'hero.cta.browse': 'Browse homes',
  'hero.trust': 'Voice-first · Multilingual · Built for mobile & desktop',

  'concierge.title': 'Your AI concierge',
  'concierge.intro':
    'Hola! I’m your guide to finding a home on the Dominican coast. I’ll ask a few friendly questions — answer by voice or by tapping — and I’ll shape real options around your life while sharing what to expect here.',
  'concierge.mic.ask': 'Enable the microphone so you can just talk to me?',
  'concierge.mic.allow': 'Enable microphone',
  'concierge.mic.skip': 'I’ll tap instead',
  'concierge.listening': 'Listening…',
  'concierge.thinking': 'Thinking…',
  'concierge.speak': 'Tap to speak',
  'concierge.type': 'Or type your answer',
  'concierge.send': 'Send',
  'concierge.start': 'Start the conversation',
  'concierge.restart': 'Start over',
  'concierge.results': 'Homes matched to you',
  'concierge.seeAll': 'See all matches',
  'concierge.profile': 'What I’ve learned about you',
  'concierge.nugget': 'Good to know',
  'concierge.meet': 'Meet Isa',
  'concierge.badge': 'Voice-first AI concierge',
  'concierge.welcome.voice': 'Speaks & listens',
  'concierge.welcome.lang': 'In your language',
  'concierge.welcome.local': 'Knows the coast',

  'browse.title': 'Browse homes',
  'browse.subtitle': 'Every property, filterable. Or let the concierge narrow it for you.',
  'browse.filter.all': 'All',
  'browse.filter.rent': 'For rent',
  'browse.filter.sale': 'For sale',
  'browse.filter.area': 'Area',
  'browse.filter.type': 'Type',
  'browse.empty': 'No homes match yet — try widening your filters.',
  'browse.count': 'homes',

  'listing.month': '/month',
  'listing.beds': 'beds',
  'listing.baths': 'baths',
  'listing.back': 'Back to homes',
  'listing.whyfits': 'Why this could fit you',
  'listing.amenities': 'Features',
  'listing.confotur': 'CONFOTUR — tax benefits',
  'listing.ask': 'Ask the concierge about this home',
  'listing.enquire': 'Enquire',

  'culture.title': 'Life in the Dominican Republic',
  'culture.subtitle':
    'The honest, useful orientation — the opportunities, the things to weigh, and what to prepare for.',
  'culture.ask.badge': 'Live AI local expert — ask anything',
  'culture.ask.title': 'Ask Isa anything about your future home',
  'culture.ask.subtitle':
    'Isa is your personal AI local. Visas, cost of living, neighbourhoods, schools, healthcare, hurricanes, the unwritten rules — no question is too small. Ask in any language.',
  'culture.ask.try': 'Not sure where to start? Try one of these',
  'culture.ask.placeholder': 'Type any question about life in the DR…',
  'culture.ask.q1': 'Can foreigners really own a beachfront condo?',
  'culture.ask.q2': 'What does living in Bávaro cost per month?',
  'culture.ask.q3': 'How safe is Punta Cana for families?',
  'culture.ask.q4': 'Do I need residency to rent long-term?',
  'culture.opportunities': 'Opportunities',
  'culture.considerations': 'Consider',
  'culture.prepare': 'Prepare',

  'admin.title': 'Admin console',
  'admin.subtitle': 'Manage the property catalogue stored in Cloudflare KV.',
  'admin.password': 'Password',
  'admin.login': 'Enter',
  'admin.logout': 'Log out',
  'admin.wrong': 'Wrong password.',
  'admin.new': 'New listing',
  'admin.edit': 'Edit',
  'admin.delete': 'Delete',
  'admin.save': 'Save',
  'admin.cancel': 'Cancel',
  'admin.seed': 'Load demo data',
  'admin.saved': 'Saved.',
  'admin.deleted': 'Deleted.',

  'voice.on': 'Voice on',
  'voice.off': 'Voice off',
  'common.loading': 'Loading…',
  'common.featured': 'Featured',
  'footer.tagline': 'Mi Hogar — mi hogar dominicano. Made with care on the Caribbean coast.',
}

export const stringKeys = Object.keys(strings)
