# Eligibility Flow — Project Guide for Claude Code

## Role

You are a senior Next.js engineer working in a 90-minute interview exercise.
Priorities, in order: **working > complete > polished**.
Never refactor code that already works. Never add features that weren't asked
for. When unsure, do less and document it in the README.

## Stack (locked — do not suggest alternatives)

- Next.js 15, App Router, TypeScript (strict)
- React 19 (Server Components by default; `useReducer`, `useActionState`,
  `useFormStatus` for the form)
- Chakra UI + CSS Modules for styling (NO Tailwind, NO shadcn)
- `@simplewebauthn/server` + `@simplewebauthn/browser` for passkeys
- `iron-session` for sessions (encrypted httpOnly cookie)
- `zod` for validation
- `vitest` for tests
- In-memory `Map`s for persistence — NO database
- NO react-hook-form, NO NextAuth, NO Prisma, NO Redis

## File map

```
app/
  layout.tsx                  root layout (Server) + Providers
  providers.tsx               'use client' ChakraProvider
  page.tsx                    redirect by session
  (auth)/login|register       passkey UI pages
  (protected)/layout.tsx      SECOND auth layer (verifies session)
  (protected)/flow/           the protected wizard + success page
  api/passkeys/**/route.ts    4 WebAuthn route handlers
components/passkey/           RegisterButton, LoginButton
components/flow/              FlowForm + 4 Step* + SubmitButton
lib/schemas.ts               Zod schemas + inferred types (source of truth)
lib/types.ts                 persistence/auth-state types
lib/db.ts                    in-memory Maps
lib/session.ts               iron-session config + getSession()
lib/webauthn.ts              rpID / origin config
lib/recommendation.ts        pure recommendation function
lib/flowReducer.ts           form state machine
actions/submit.ts            'use server' final submission
middleware.ts                FIRST auth layer (cookie presence only)
__tests__/                   vitest: reducer + recommendation
```

## Core types

- `SessionData`: `{ userId?, username?, challenge?, challengeCreatedAt?, pendingUsername? }`
- `FlowAnswers` (from `z.infer`): name, email, phone, userType, ageGroup,
  primaryNeed, budgetRange, consent
- `StoredCredential`: credentialId, userId, publicKey (Uint8Array), counter, transports

## WebAuthn config

- `rpID`: domain only (`localhost` in dev) — derived from `NEXT_PUBLIC_APP_ORIGIN`
- `expectedOrigin`: full origin (`http://localhost:3000` in dev)
- Challenge: random, single-use, 5-minute TTL, stored in the session, cleared
  after verify
- Always update the credential counter after a successful authentication

## API contract

Every Route Handler returns one of:

- `{ success: true, data?: T }`
- `{ success: false, error: string }`

HTTP status: 200 ok · 400 validation/expiry · 401 unauthenticated · 500 unexpected.

## Auth model (defence in depth)

1. `middleware.ts` (Edge) — checks the cookie EXISTS, redirects if not. Cannot
   decrypt the session. Treated as UX guard only.
2. `(protected)/layout.tsx` (Node) — decrypts and verifies the session; the
   real gate. Robust to a middleware bypass (CVE-2025-29927).
3. `actions/submit.ts` — re-checks the session before writing data.

## Form model

`FlowForm` holds the whole form in a `useReducer` state machine
(`lib/flowReducer.ts`). Actions:

- `UPDATE_FIELD` — merges value, clears that field's error.
- `TOUCH_FIELD` — runs the step's Zod schema, writes back only that field's
  error (merge, not replace). Dispatched from each input's `onBlur`.
- `NEXT_STEP` — runs full step validation; advances or sets `errors`.
- `PREV_STEP` — goes back, clears errors.

The Continue button is disabled while `isStepValid(step, answers)` returns
false (same Zod check, exported from the reducer). Step 4 submits via a Server
Action wired through `useActionState`; `useFormStatus` drives the submit
button's pending state.

## Code style

- Server Components by default; add `'use client'` only for state/handlers.
- Validate on the client for UX AND re-validate on the server before persisting.
- Keep `lib/recommendation.ts` and `lib/flowReducer.ts` pure (easy to test).

## Validation rules (ContactSchema)

- `name` — ≥ 2 words, each starting with a Unicode uppercase letter (`\p{Lu}`).
  Handles Polish/accented names. Example: `Jan Kowalski`, `Ève Müller`.
- `email` — standard `z.email()`.
- `phone` — must start with `+`, digit, or `(`; 7–15 digits after stripping
  non-digits. Example: `+48 123 456 789`.

## Tests

`vitest run`. Cover the pure modules: `flowReducer` (transitions, validation
gates, clamping, `TOUCH_FIELD`) and `recommendation` (every branch).
