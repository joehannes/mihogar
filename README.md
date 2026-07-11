# Mi Hogar 🏝️ — *mi hogar dominicano*

A voice-first, multilingual **AI concierge** for Dominican Republic housing —
rentals, villas, houses and apartments around **Bávaro / Punta Cana** and beyond.
Instead of a cold search box, a warm concierge named **Isa** guides each visitor
through a short, patternized discovery conversation, teaches them the local
culture and practicalities as they go, and then intelligently matches homes to
their life.

Built as a **frontend-only** project that deploys to **Cloudflare Pages**, using
Cloudflare's **free** serverless primitives (Pages Functions + Workers AI + KV)
for all the intelligence.

---

## ✨ What it does

- **🎙️ Voice-first concierge.** Ask for the mic, then just *talk*. Answers are
  understood on-device via the Web Speech API, with a Whisper (Workers AI)
  fallback for browsers that lack it. Isa replies out loud with the browser's
  built-in text-to-speech, preferring enhanced/Spanish voices.
- **🧭 Patternized discovery.** A deterministic 6-step schema (intent → household
  → budget → lifestyle → experience → finance) gives every visitor a reliable
  path to real results, while the LLM interprets free-form spoken answers and
  personalizes each reply.
- **🌴 Culture as you go.** Every answer surfaces a distinctive, honest cultural
  nugget — *what to expect, what to weigh, what to prepare for* — so people learn
  about life in the DR while they choose.
- **🤖 Intelligent matching.** A deterministic, explainable scorer ranks the KV
  catalogue against the visitor's profile; the AI layer only *phrases* the "why
  this fits you" — so results are always sensible, even with zero neurons spent.
- **🌍 Realtime translation.** The whole UI translates on the fly (Workers AI
  m2m100), cached per-language in KV + localStorage. Isa answers directly in the
  chosen language.
- **🛠️ Admin console.** Password-gated CRUD over the KV catalogue — add photos
  (hosted URLs), descriptions and full property data. Default password:
  `mario_housing`.
- **📱 Mobile & desktop.** Designed for thumbs first: big voice orb, tappable
  option chips, sticky filters, safe-area aware, reduced-motion friendly.
- **💚 Never breaks.** If the AI/KV bindings aren't wired yet, everything
  degrades gracefully to bundled seed data, on-device voice and rule-based
  matching.

---

## 🧱 Tech stack

| Layer | Choice |
|---|---|
| UI | **React 18 + Vite 5** |
| Design | **Chakra UI v2** + **Framer Motion** (custom Caribbean theme) |
| Routing | React Router v6 (data router, code-split routes) |
| Hosting | **Cloudflare Pages** (static SPA + `/functions`) |
| AI (free) | **Workers AI** — Llama 3.3 (concierge + ranking), Whisper (STT), m2m100 (translation) |
| Voice out | Browser **SpeechSynthesis** (free, built-in) |
| Data | **Cloudflare KV** — listings as JSON objects + cached translations |

All AI runs on the Workers AI **free allocation** (10,000 neurons/day). The
matching scorer and browser TTS cost **zero** neurons.

---

## 🚀 Quick start

```bash
npm install

# 1) Pure SPA dev (no Functions; uses seed data + browser voice)
npm run dev

# 2) Full local stack with Functions + KV + AI bindings
npm run pages:dev      # wrangler pages dev

# Build for production
npm run build
```

> `npm run dev` is fine for UI work. To exercise `/api/*` (chat, translate, stt,
> search, KV admin) locally, use `npm run pages:dev`, which runs the Functions
> runtime. See **[docs/DEPLOY.md](docs/DEPLOY.md)** for binding KV + AI.

---

## 🗺️ Project structure

```
├── functions/api/            Cloudflare Pages Functions (the serverless backend)
│   ├── _shared.js            auth (HMAC token), AI/KV helpers, JSON extraction
│   ├── chat.js               concierge LLM — classify answers + reply in-language
│   ├── search.js             intelligent KV ranking (scorer + AI "why")
│   ├── translate.js          realtime UI translation, cached in KV
│   ├── stt.js                Whisper speech-to-text fallback
│   ├── admin/login.js        password → bearer token
│   └── listings/…            KV CRUD + seed loader
├── src/
│   ├── data/                 discovery schema, culture guide, seed listings
│   ├── lib/matching.js       shared deterministic matcher (client + server)
│   ├── hooks/                useVoiceInput, useSpeechSynthesis, useListings
│   ├── context/AppContext    language, translation, voice, client profile
│   ├── components/           layout, listings, concierge, common
│   └── pages/                Home, Concierge, Browse, ListingPage, Culture, Admin
├── wrangler.toml             Pages config (KV + AI bindings, admin password)
└── docs/                     VISION.md (research & ideation), DEPLOY.md (setup)
```

---

## 🔐 Admin

Visit `/admin`, enter the password (`mario_housing` by default — override
`ADMIN_PASSWORD` in the Cloudflare dashboard for production). You can create,
edit and delete listings, and one-click **Load demo data** into KV. Photos are
stored as hosted image URLs (paste links from Cloudflare Images, R2, Imgur,
etc.); with no photo, a tasteful on-brand gradient placeholder is shown.

---

## 📚 More

- **[docs/VISION.md](docs/VISION.md)** — the research, ideas and product thinking
  behind the multi-modal, AI-driven experience.
- **[docs/DEPLOY.md](docs/DEPLOY.md)** — click-by-click Cloudflare setup (KV, AI,
  password, deploy).
