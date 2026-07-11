# Deploying Mi Hogar to Cloudflare Pages

Mi Hogar is a Cloudflare Pages application: a static React/Vite SPA plus the
`/functions` directory (serverless endpoints) with two bindings — **Workers AI**
and a **KV namespace**. This guide takes you from zero to a live, AI-powered
site.

Everything here uses the **free** Cloudflare tiers.

---

## Prerequisites

- A Cloudflare account (free).
- Node 18+ and this repo checked out.
- The Wrangler CLI (bundled as a dev dependency): `npx wrangler --version`.

Log in once:

```bash
npx wrangler login
```

---

## Option A — Deploy from the dashboard (easiest)

1. **Push this repo to GitHub** (already done if you're reading this in the PR).
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to
   Git**, pick the `mihogar` repo.
3. Build settings:
   - **Framework preset:** *None* (or Vite)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Create the **KV namespace**: **Storage & Databases → KV → Create namespace**,
   name it `mihogar` (or anything).
5. Bind it to the Pages project: **your Pages project → Settings → Bindings →
   Add → KV namespace**:
   - Variable name: **`LISTINGS`**
   - KV namespace: the one you just created
6. Add the **Workers AI** binding: **Settings → Bindings → Add → Workers AI**:
   - Variable name: **`AI`**
7. (Optional) Set the admin password: **Settings → Variables and Secrets → Add**
   - `ADMIN_PASSWORD` = your password (defaults to `mario_housing` if unset)
8. **Redeploy** (Deployments → Retry/redeploy) so the bindings take effect.
9. Open the site → **/admin** → log in → **Load demo data** to populate KV.

---

## Option B — Deploy from the CLI

1. Create the KV namespace and copy its `id`:

   ```bash
   npx wrangler kv namespace create LISTINGS
   ```

2. Paste the returned `id` into `wrangler.toml`:

   ```toml
   [[kv_namespaces]]
   binding = "LISTINGS"
   id = "PASTE_THE_ID_HERE"
   ```

   The `[ai]` binding and `ADMIN_PASSWORD` are already in `wrangler.toml`.

3. Build and deploy:

   ```bash
   npm run pages:deploy      # = npm run build && wrangler pages deploy dist
   ```

4. Visit **/admin**, log in with `mario_housing`, click **Load demo data**.

---

## Local development with the full stack

`npm run dev` runs the SPA only (no Functions → seed data + browser voice).

To run the Functions, KV and AI locally:

```bash
npm run pages:dev        # wrangler pages dev
```

- KV works locally out of the box (Wrangler simulates it).
- Workers AI calls proxy to Cloudflare (you must be `wrangler login`-ed);
  remote inference counts against your free neurons.

---

## The two bindings, in one glance

| Binding | Variable | What it powers |
|---|---|---|
| KV namespace | `LISTINGS` | Property listings (`listing:<id>`) + cached translations (`i18n:<lang>`) |
| Workers AI | `AI` | Concierge LLM, Whisper STT, m2m100 translation |

If a binding is missing, the site still works — it falls back to bundled seed
data, browser-only voice, and English UI — so you can deploy first and wire
bindings second.

---

## Data model (KV)

Each listing is a JSON object stored under `listing:<id>`:

```json
{
  "id": "villa-coralia-caplata",
  "title": "Villa Coralía — golf-front retreat",
  "type": "villa",
  "transaction": "sale",
  "price": 685000,
  "currency": "USD",
  "location": "Cocotal Golf & Country Club, Bávaro",
  "area": "cocotal",
  "beds": 4, "baths": 4, "sizeM2": 420, "lotM2": 900,
  "amenities": ["private-pool", "gated", "inverter"],
  "vibe": ["golf-resort", "gated-community"],
  "intentFit": ["buy-home", "invest"],
  "household": ["family", "couple"],
  "budgetTier": "premium",
  "confotur": false,
  "inverter": true,
  "featured": true,
  "description": "…",
  "images": ["https://…/photo1.jpg"],
  "createdAt": "2026-01-12T10:00:00Z"
}
```

Manage all of this from **/admin** — no manual KV editing required. Photos are
hosted image URLs (from Cloudflare Images, R2, Imgur, etc.); leave `images` empty
and a branded gradient placeholder is shown instead.

---

## Security notes

- The admin password gates all writes. The login endpoint returns an HMAC bearer
  token derived from the password; write endpoints re-derive and compare it, so
  no session store is needed and the raw password isn't stored client-side.
- **Change `ADMIN_PASSWORD`** from the default before going live.
- Consider Cloudflare Access in front of `/admin` for a second factor.
