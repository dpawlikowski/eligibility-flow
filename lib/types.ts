/**
 * Shared domain types for the eligibility-flow app.
 *
 * Form-answer shapes live in `schemas.ts` and are derived from Zod
 * (single source of truth). The types here describe the persistence and
 * auth-state shapes that aren't user input.
 */

/** A registered user. */
export interface User {
  id: string; // crypto.randomUUID()
  username: string; // the email used at registration
  createdAt: number; // Date.now()
}

/**
 * A stored WebAuthn credential (passkey public key + metadata).
 * The private key never leaves the user's device.
 */
export interface StoredCredential {
  /** base64url-encoded credential ID returned by the authenticator */
  credentialId: string;
  /** foreign key -> User.id */
  userId: string;
  /** the public key bytes, used to verify future assertions */
  publicKey: Uint8Array;
  /** signature counter — must strictly increase (replay protection) */
  counter: number;
  /** transports the authenticator advertised (usb, internal, hybrid, ...) */
  transports?: string[];
  createdAt: number;
}

/**
 * Data stored in the encrypted iron-session cookie.
 *
 * `userId` / `username` present => the user is authenticated.
 * `challenge` is a short-lived, single-use value used during a WebAuthn
 * ceremony and is cleared immediately after verification.
 */
export interface SessionData {
  userId?: string;
  username?: string;
  challenge?: string;
  challengeCreatedAt?: number;
  /**
   * Username captured at the start of a registration ceremony, before the
   * user record is committed on successful verification.
   */
  pendingUsername?: string;
}

/** A submitted eligibility request, persisted after the flow completes. */
export interface FlowSubmission {
  id: string;
  userId: string;
  answers: import("./schemas").FlowAnswers;
  recommendation: Recommendation;
  submittedAt: number;
}

/** A recommendation produced from the user's answers. */
export interface Recommendation {
  id: string;
  title: string;
  description: string;
  nextSteps: string[];
}

/** Uniform response contract for every Route Handler. */
export type ApiResponse<T = unknown> =
  | { success: true; data?: T }
  | { success: false; error: string };
