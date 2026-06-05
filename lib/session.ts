import { getIronSession, type IronSession } from "iron-session";
import { cookies } from "next/headers";
import type { SessionData } from "./types";

/**
 * Session configuration.
 *
 * iron-session encrypts the whole session object into a single httpOnly
 * cookie (AES-256-GCM + signed). No server-side session store is needed,
 * which keeps the demo dependency-free. The trade-off: the cookie is bound
 * to SESSION_SECRET, so a multi-instance production deployment would move
 * the short-lived WebAuthn challenge into a shared store (e.g. Redis).
 */

const password = process.env.SESSION_SECRET;

if (!password || password.length < 32) {
  // Fail fast and loudly rather than silently issuing weak cookies.
  throw new Error(
    "SESSION_SECRET must be set and at least 32 characters. " +
      "Copy .env.local.example to .env.local and set a strong value.",
  );
}

export const sessionOptions = {
  password,
  cookieName: "eligibility_session",
  cookieOptions: {
    httpOnly: true, // not readable by client-side JS (XSS protection)
    secure: process.env.NODE_ENV === "production", // HTTPS-only in prod
    sameSite: "lax" as const, // CSRF mitigation; "lax" keeps top-level nav working
    path: "/",
  },
};

/**
 * Read (or create) the encrypted session for the current request.
 *
 * Next.js 15: `cookies()` is async and must be awaited before use.
 */
export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

/** Challenge time-to-live: 5 minutes. */
export const CHALLENGE_TTL_MS = 5 * 60 * 1000;

/** True if the stored challenge is missing or older than the TTL. */
export function isChallengeExpired(session: SessionData): boolean {
  if (!session.challenge || !session.challengeCreatedAt) return true;
  return Date.now() - session.challengeCreatedAt > CHALLENGE_TTL_MS;
}
