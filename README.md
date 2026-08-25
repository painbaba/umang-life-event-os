# Life Event OS — Concept Demo

**UMANG lists India's government. Life Event OS walks you through it.**
One guided journey per life event, chaining real services across central AND state
departments, reusing documents once via a mock DigiLocker, with honest cross-department
progress ("Step 3 of 5 · MP govt part pending").

> Concept demo — not an official government product. 100% mocked data, zero network calls.

## Judge fast path (<90s)

1. Open the deployed URL on a phone-sized window (incognito)
2. Tap **"Enter as demo citizen (Priya Sharma)"** → Home < 5s
3. Tap **👶 Had a baby** → 5-step plan, "3 documents already pulled from DigiLocker"
4. **Allow & continue** on the consent drawer → blast through Steps 1–5
   (everything pre-filled; watch handoff slides between departments and the
   birth certificate become an *input* in Step 5)
5. Completion ledger = 4 ✓ + 1 amber "External pending" (deliberate honesty)
6. **Documents** tab → reuse badges; **Journeys → timeline** → pending item + reminder chip
7. Toggle **हिं** anywhere — everything flips, including microcopy
8. Refresh mid-journey — progress survives (localStorage)

Demo credentials (manual path): phone `99999 99999` · MPIN `1234` (printed on the login screen).

Second walkable journey: **💼 Lost a job** (EPFO settlement → skills → ration update).

## Stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · zustand (persisted state machine) · framer-motion.
System font stack only, no webfonts, no API keys, no analytics. Bundle well under 300KB gz.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
```

## Deploy

```bash
npx vercel login   # one-time
npx vercel --prod  # project name umang-life-event-os
```

## Accessibility

Text size A± · high contrast · dyslexia-friendly font · reduce motion · read-aloud placeholder.
Prefs apply instantly app-wide and persist. Language + progress also persist across reloads.

## Snap a letter (Phase-2, classification only)

Home shows **"Snap a letter, we'll find your journey"**: DPDP-style consent → camera/gallery
(or 3 seeded demo letters) → `/api/snap-classify` suggests ONE life-event card
(`{event_type, confidence, docs_needed_hint[]}`). Advisory only — nothing auto-fills,
nothing navigates, journeys stay hardcoded. Photos are read once in memory and never
stored, logged, or submitted.

- **Optional key:** set `OPENAI_API_KEY` (server-side env) to enable real gpt-4o vision
  classification. Leave it EMPTY and the app still demos perfectly: the seeded demo
  letters run through a clearly-labeled `(mock)` classifier, while real photos get an
  honest "Couldn't read it — pick your situation" fallback into the card grid.
- Confidence <0.7, errors, or missing key always fall back honestly. The five preset
  cards remain the primary path.

## AI features (Phase-2, Gemini)

All AI runs server-side via Google Gemini (`GEMINI_API_KEY_1..6`, rotation pool, 8s timeout,
silent fallback). Every AI surface is badged **"AI-assisted · verify details"**, gated by a
DPDP-style consent drawer, and processes ephemerally — nothing stored.

- **Snap a letter (v2)** — `POST /api/snap-classify`: photo → `{event_type, confidence,
  entities}` (birth slip / electricity bill / termination letter schemas). Matched →
  **entity review screen**: every field editable, yellow until confirmed, green after.
  Journey pre-fills only after confirmation. Unknown / <0.7 confidence → card-grid fallback.
  Seeded demo letters: birth slip, electricity bill, termination, blurry.
- **Voice Saarthi (one-shot)** — `POST /api/voice-intent`: one spoken utterance
  (Hindi/Hinglish/English) → journey hint → opens the matched journey with a spoken
  summary composed **only from seed data**. No dialogue, no generated answers.
  Label: *(voice beta · Hindi/Hinglish)*. Deny/none/low-confidence → cards.
- **Explain this simply** — `POST /api/explain-status`: pending/submitted chips get a
  plain-language explanation + 2-step fix, citing the seed rule (`Rule: seed:…`). The AI
  can never mutate status or invent rules; offline falls back to the seed-rule template.

## Why we don't generate journeys

An LLM that invents a "journey" can invent an entitlement that does not exist — and a
citizen who acts on it loses real time, money, or trust. So the core law of this demo is:
**the seven life-event journeys are hardcoded, config-driven chains built from seed data.**
AI may read your letter, hear your situation once, and explain jargon — but every step,
department, fee and timeline comes from the same reviewed seed as the rest of the app.
For anything outside our curated set, we link to the official scheme finder
([myscheme.gov.in](https://myscheme.gov.in)) instead of synthesising answers. There is no
journey-generation route in this codebase — by design, and asserted by tests.

## Curated journeys (7 total)

👶 Had a baby (5 steps) · 💼 Lost a job (3) · 🏠 Moving cities (3) · 🧓 Retiring (3) ·
🕊️ Death in family (3) · 🌾 Farmer support (2: solar pump + crop insurance) ·
🏪 Small business (2: SVANidhi + Udyam). All config-driven, all fully walkable.

## Routes

| Route | Purpose |
|---|---|
| `/` | Home — 7 journey cards, snap, voice, coach, trending |
| `/login` | Demo account (split-screen on desktop) |
| `/journey/[id]` | Journey workspace (desktop: map + active step side-by-side) |
| `/journey/[id]/step/[n]` | Full-page step |
| `/journey/[id]/complete` | Completion ledger |
| `/ack/[jid]` | Printable acknowledgement slip + QR (SHA-256 of ledger) |
| `/documents` `/status` `/help` `/journeys` | Mock DigiLocker · timeline · help · overview |
| `/admin` | Simulated inter-departmental bridge + revocation log |
| `/api/snap-classify` `/api/voice-intent` `/api/explain-status` | Gemini-powered, server-side key only |

## Reset

Help tab → **Reset demo data** (or clear localStorage key `leo-v1`).
