---
name: webauthn-flow
description: WebAuthn passkey registration and authentication for this project. Use when creating or modifying any /api/passkeys/* route handler, the RegisterButton/LoginButton components, or anything touching the passkey ceremony, iron-session challenge, or credential storage.
---

# WebAuthn flow

Library: `@simplewebauthn/server` (v13) on the server, `@simplewebauthn/browser`
(v13) in the client. Config in `lib/webauthn.ts`: `rpID` (domain only),
`expectedOrigin` (full origin), `rpName`.

## Registration ceremony (2 handlers)

### POST /api/passkeys/register/options

1. Validate body `{ username: email }` with zod.
2. If the user exists, build `excludeCredentials` from their stored creds so
   the browser won't create a duplicate.
3. `generateRegistrationOptions({ rpName, rpID, userName, attestationType:
   "none", excludeCredentials, authenticatorSelection: { residentKey:
   "preferred", userVerification: "preferred" } })`.
4. Store `session.challenge = options.challenge`,
   `session.challengeCreatedAt = Date.now()`, `session.pendingUsername =
   username`; `await session.save()`.
5. Return `{ success: true, data: options }`.

### POST /api/passkeys/register/verify

1. Get session; bail if `isChallengeExpired(session)` or no `pendingUsername`.
2. `verifyRegistrationResponse({ response: body, expectedChallenge:
   session.challenge, expectedOrigin, expectedRPID: rpID })`.
3. On `verified`, read `registrationInfo.credential` ({ id, publicKey,
   counter }) and persist it with the user id.
4. Clear `challenge`, `challengeCreatedAt`, `pendingUsername`; set
   `session.userId` + `session.username`; save.

## Authentication ceremony (2 handlers)

### POST /api/passkeys/authenticate/options

1. Body optional. If `{ username }` given and the user exists, set
   `allowCredentials` to their credential ids; otherwise omit (usernameless /
   discoverable).
2. `generateAuthenticationOptions({ rpID, userVerification: "preferred",
   allowCredentials })`.
3. Store challenge + timestamp; save. Return options.

### POST /api/passkeys/authenticate/verify

1. Get session; bail if challenge expired.
2. Look up the credential by `body.id`; 400 if unknown.
3. `verifyAuthenticationResponse({ response, expectedChallenge,
   expectedOrigin, expectedRPID: rpID, credential: { id, publicKey, counter,
   transports } })`.
4. Replay protection: if `newCounter > 0 && newCounter <= stored.counter`,
   reject (possible cloned authenticator). Otherwise update the counter.
5. Clear challenge; set `userId` + `username`; save.

## Client components

`startRegistration({ optionsJSON })` / `startAuthentication({ optionsJSON })`
wrap the browser WebAuthn calls. Flow: fetch options -> start* -> fetch verify
-> on success `router.push("/flow")`. Catch errors (includes user
cancellation) and show them.

## Gotchas (most common bugs)

- `rpID` must be the domain WITHOUT scheme (`localhost`), `expectedOrigin` WITH
  scheme (`http://localhost:3000`). Mismatch is the #1 failure.
- Always `await session.save()` after setting the challenge or it won't persist.
- Challenge is single-use: clear it after verify.
- Next.js 15: `cookies()` is async — `getSession()` already awaits it.
- WebAuthn needs a secure context: works on `localhost` and HTTPS only.
