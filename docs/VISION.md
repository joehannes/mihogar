# Mi Hogar — Vision, Research & Ideation

This document captures the thinking behind Mi Hogar: the research that grounds
the technical choices, the product ideas explored, and the multi-modal,
AI-driven interaction design.

---

## 1. The core insight

Buying or renting a home abroad is **90% anxiety and 10% listings**. People
arriving to the Dominican coast don't primarily need another grid of photos —
they need a trustworthy guide who understands their situation, tells them the
truth about how things work here, and *then* shows them the right homes.

So the product is not "a portal with search". It's **a concierge** — a warm,
knowledgeable local (Isa) — wrapped around a real catalogue. The listings are
the payoff; the guidance and the cultural education are the experience.

Two principles fall out of this:

1. **Voice-first, visuals-led.** On a phone, on a beach, in a second language,
   *talking* beats typing and *seeing* beats reading. The concierge listens and
   speaks; the screen carries the imagery and the tappable shortcuts.
2. **Reliability over cleverness.** The flow must always reach a useful result,
   translate, and match sensibly — even if the AI is slow, rate-limited, or
   off. AI *elevates* a deterministic core; it is never load-bearing.

---

## 2. Research: the free-AI stack on Cloudflare

The brief required *free* AI and Cloudflare hosting. Findings that shaped the
build:

- **Workers AI free allocation**: ~10,000 neurons/day, resets 00:00 UTC. Enough
  for real interactive use when the deterministic core does the heavy lifting
  and AI is reserved for language + phrasing.
- **Models used** (all on Workers AI):
  - `@cf/meta/llama-3.3-70b-instruct-fp8-fast` — multilingual concierge dialogue,
    answer classification, and "why this fits" phrasing (falls back to
    `llama-3.1-8b-instruct`).
  - `@cf/openai/whisper-large-v3-turbo` — multilingual speech-to-text fallback.
  - `@cf/meta/m2m100-1.2b` — UI translation.
- **Voice output**: the **browser's built-in SpeechSynthesis** is free, offline,
  and surprisingly good (Siri/Google/Microsoft neural voices where available).
  No AI TTS needed — we pick the best local voice for the chosen locale.
- **Speech input**: the **Web Speech API** (`SpeechRecognition`) is free and
  on-device in Chromium/Safari. Whisper covers the gaps (desktop Firefox, some
  iOS setups). One unified `useVoiceInput` hook hides the difference.
- **Hosting shape**: a React+Vite SPA deploys to Cloudflare Pages as static
  assets; the `/functions` directory becomes serverless endpoints with `KV` and
  `AI` bindings on `context.env`. This is what makes a "frontend-only" repo able
  to do server-side AI and data — no separate backend to run.
- **Data**: KV stores each listing as a JSON object under `listing:<id>`, and
  caches each language's translated UI dictionary under `i18n:<lang>` so the
  first visitor to pick a language pays a few neurons and everyone after is free.

**Cost model in practice:** matching + browser TTS + cached translations cost
**zero** neurons. Neurons are spent only on live concierge replies and the first
translation of each language — comfortably inside the free tier for a boutique
agency's traffic.

---

## 3. Personas (who we're guiding)

- **The snowbird couple** — escaping winter, wants a furnished beach condo to
  rent each season, cares about walkability and an easy landing.
- **The remote-working nomad** — needs fibre + an inverter so calls never drop;
  values nightlife and community.
- **The retiring pensioner** — slower pace, residency questions, healthcare
  proximity, value for money.
- **The family relocating** — schools, safety, space, a garden and a dog.
- **The investor** — ROI, CONFOTUR tax benefits, rental demand, clean title.
- **The already-local** — skip the basics, filter hard on specifics.

The discovery schema is built to place a visitor among these within ~6 questions,
then let AI + the scorer do the rest.

---

## 4. The discovery schema (patternized + AI-interpreted)

A deterministic sequence the concierge conducts, each step mapping to a field on
a persisted `ClientProfile`:

`intent → household → budget → lifestyle(vibe, multi) → experience → finance`

For each step:
- The UI offers **tappable option chips** (instant, zero-neuron path) *and* a
  **voice/text** path (AI classifies the free-form answer onto the options).
- On an answer, a **cultural nugget** for the chosen option appears — the
  "learning while deciding" moment — optionally augmented by a one-line AI
  insight.
- A live **profile summary** grows so the visitor feels they're *getting
  somewhere*.

Because structure is deterministic and interpretation is AI, the experience is
both reliable and natural.

---

## 5. Multi-modal interaction design

| Modality | Role |
|---|---|
| **Voice in** | Primary answer channel; hands-free on mobile. Web Speech API → Whisper fallback. |
| **Voice out** | Isa reads questions, replies and nuggets aloud (toggleable). |
| **Tap** | Fast, unambiguous alternative for every step (chips, filters). |
| **Text** | Always available; the universal fallback. |
| **Visuals** | Imagery-led cards; animated, glanceable; gradient placeholders so it's beautiful before real photos exist. |
| **Language** | Realtime UI translation + in-language AI replies. |

Motion (Framer) is used with restraint: gentle reveals, a living voice orb,
card lift on hover — and it fully respects `prefers-reduced-motion`.

---

## 6. Cultural education (the differentiator)

The brief asked to *"explain superficially but distinctively the pros and
considerations and opportunities and things to prepare for."* This lives in two
places:

- **Inline nuggets** during discovery (contextual, one at a time).
- **The Culture page** — eight primers (buying as a foreigner, residency, cost of
  living, power/water/internet, climate & seasons, community, getting around,
  where near Bávaro), each split into **Opportunities / Consider / Prepare**,
  plus an "ask Isa anything" box.

Content is honest and specific to the DR: freehold ownership for foreigners,
Deslinde/título, CONFOTUR tax relief, inverters and cisternas, hurricane season,
pensionado residency, guaguas, and the warmth of trying a little Spanish.

---

## 7. Matching: deterministic core, AI polish

`src/lib/matching.js` scores each listing against the profile across intent,
budget proximity, household fit, lifestyle overlap, and investor/CONFOTUR and
remote-work bonuses — returning a score **and** human-readable reasons. The same
module runs client-side (instant/offline) and inside `/api/search`. AI only
rewrites the "why this fits you" sentence in the visitor's language; if it's
unavailable, a template explanation is already there.

This is the safest possible design: results never depend on an LLM returning
perfect JSON.

---

## 8. Ideas captured for the future

Deliberately out of scope for v1, but the architecture leaves room for:

- **WhatsApp / email enquiry** handoff from the listing page (stub included).
- **Cloudflare Images / R2** for owner photo uploads (admin currently takes
  hosted URLs to respect KV value limits).
- **Map view** with area pins (Bávaro, Cap Cana, Uvero Alto…).
- **Mortgage / cost-of-purchase estimator** driven by the CONFOTUR flag.
- **Saved profile → email digest** of new matches (needs a queue + email
  binding).
- **Voice-driven browse** ("show me cheaper ones near the beach") — the
  `foldQueryIntoProfile` groundwork is in `/api/search`.
- **AI-generated area guides** cached in KV per neighbourhood.

---

## 9. Why these framework choices

- **Chakra UI v2 + Framer Motion**: a mature, accessible component system with a
  battle-tested motion integration — the right call for a polished build without
  fighting a newer API's churn. A custom Caribbean theme (ocean/coral/sand/palm)
  gives it a distinct, premium feel.
- **Vite**: fast, simple SPA output that Pages serves directly.
- **Pages Functions over a separate API**: keeps it genuinely frontend-only from
  the repo's perspective while unlocking KV + Workers AI.
