/**
 * WebAuthn / Relying Party configuration.
 *
 * - rpID is the *domain only* (no scheme, no port). For local dev this is
 *   "localhost". In production it must be your registrable domain, e.g.
 *   "app.example.com".
 * - expectedOrigin is the *full origin* (scheme + host + port) the browser
 *   reports. Mismatching these two is the single most common WebAuthn bug,
 *   so they are derived from one env var here.
 *
 * Passkeys are origin-bound: the authenticator refuses to sign for an origin
 * that doesn't match the rpID it was created against. That is what makes them
 * phishing-resistant.
 */

const origin = process.env.NEXT_PUBLIC_APP_ORIGIN ?? "http://localhost:3000";

export const rpName = "Eligibility Flow";

/** Domain only, derived from the configured origin. */
export const rpID = new URL(origin).hostname;

/** Full origin string the browser will send during ceremonies. */
export const expectedOrigin = origin;
