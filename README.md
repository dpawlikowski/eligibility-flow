# Eligibility Flow

A Next.js 15 + TypeScript application: passkey authentication guarding a
multi-step eligibility / product-recommendation journey.

> Built for a 90-minute, AI-assisted technical exercise.

---

## How to run

```bash
npm install

cp .env.local.example .env.local
# Set SESSION_SECRET to a random string >= 32 chars.
# Quick way: openssl rand -base64 32

npm run dev
# open http://localhost:3000

npm run typecheck   # tsc --noEmit
npm run test        # vitest unit tests
```

**Requirements:** Node 20+, a browser that supports passkeys (Touch ID, Windows
Hello, Android biometrics, or a hardware key). WebAuthn requires `localhost` or
HTTPS — `localhost` works out of the box.

**Walkthrough:** `/register` → enter email → create passkey → `/flow` →
fill steps 1–4 → review recommendation → consent → submit → `/flow/success`.
Then `/login` → sign in → back to `/flow`.

> **After a server restart the in-memory database is empty.** Your browser
> passkey remains on the device, but the server no longer knows about it.
> Click "Create a passkey" to re-register.

---

## What I built

- **Passkey auth** — register + sign-in via `@simplewebauthn/server` /
  `@simplewebauthn/browser`, across 4 route handlers. Challenge is random,
  single-use, 5-minute TTL, stored in the encrypted session.
- **Defence-in-depth auth** — three independent layers: `middleware.ts` (cookie
  presence, Edge), `(protected)/layout.tsx` (full session decrypt, Node), and
  `actions/submit.ts` (session re-check before write).
- **4-step form** — `useReducer` state machine (`lib/flowReducer.ts`). Zod
  validates each step on "Continue"; individual fields also validate on blur
  (`TOUCH_FIELD` action). Continue is disabled until all fields in the current
  step pass validation.
- **Strict contact validation** — full name requires ≥ 2 words each starting
  with a Unicode capital letter (handles Polish, accented names). Phone accepts
  international formats with 7–15 digits.
- **Recommendation engine** — pure function mapping answers → one of 6
  recommendations. Computed client-side for instant preview, recomputed
  server-side before persisting (client value is never trusted).
- **Server Action submission** — React 19 `useActionState` + `useFormStatus`,
  with server-side full-payload re-validation via Zod.
- **In-memory persistence** — three `Map`s behind `lib/db.ts` for users,
  credentials, and submissions.
- **Unit tests** — `flowReducer` (transitions, validation gates, blur action)
  and `recommendation` (all branches), via Vitest.

---

## What is incomplete / tradeoffs

| Topic | Decision |
|---|---|
| **No database** | In-memory `Map`s reset on restart. Isolated behind `lib/db.ts` — swap for Postgres/Drizzle by changing one file. |
| **No account recovery** | Lost device = lost access. Production needs backup codes or a secondary passkey. |
| **One passkey per account** | Adding/removing passkeys isn't built. |
| **No rate limiting** | `/api/passkeys/*` endpoints are unprotected against abuse. |
| **Contact details are mock** | Name/email/phone are stored but never sent anywhere. |
| **Tests cover pure logic only** | No e2e (Playwright virtual authenticator) or React Testing Library component tests. |
