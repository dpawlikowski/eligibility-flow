import { NextResponse } from "next/server";
import {
  verifyAuthenticationResponse,
  type AuthenticationResponseJSON,
} from "@simplewebauthn/server";
import { db } from "@/lib/db";
import { getSession, isChallengeExpired } from "@/lib/session";
import { rpID, expectedOrigin } from "@/lib/webauthn";
import type { ApiResponse } from "@/lib/types";

/**
 * POST /api/passkeys/authenticate/verify
 *
 * Step 2 of login. Verifies the assertion signature against the stored
 * public key, enforces the signature counter (replay protection), updates
 * it, clears the challenge, and establishes the session.
 */

export async function POST(req: Request) {
  try {
    const session = await getSession();

    if (isChallengeExpired(session)) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Challenge expired — please try again" },
        { status: 400 },
      );
    }

    const body = (await req.json()) as AuthenticationResponseJSON;

    const credential = db.getCredentialById(body.id);
    if (!credential) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Unknown passkey" },
        { status: 400 },
      );
    }

    const verification = await verifyAuthenticationResponse({
      response: body,
      expectedChallenge: session.challenge!,
      expectedOrigin,
      expectedRPID: rpID,
      requireUserVerification: false,
      credential: {
        id: credential.credentialId,
        publicKey: credential.publicKey,
        counter: credential.counter,
        transports: credential.transports as never,
      },
    });

    if (!verification.verified) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Sign-in could not be verified" },
        { status: 400 },
      );
    }

    // Replay protection: the new counter must exceed the stored one.
    // (Authenticators that always report 0 are exempt by spec.)
    const { newCounter } = verification.authenticationInfo;
    if (newCounter > 0 && newCounter <= credential.counter) {
      console.warn(
        `[authenticate/verify] counter regression for ${credential.credentialId} ` +
          `(stored=${credential.counter}, got=${newCounter}) — possible cloned authenticator`,
      );
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Sign-in rejected" },
        { status: 400 },
      );
    }
    db.updateCredentialCounter(credential.credentialId, newCounter);

    const user = db.getUserById(credential.userId);

    session.challenge = undefined;
    session.challengeCreatedAt = undefined;
    session.userId = credential.userId;
    session.username = user?.username;
    await session.save();

    return NextResponse.json<ApiResponse>({ success: true });
  } catch (err) {
    console.error("[authenticate/verify]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Could not complete sign-in" },
      { status: 500 },
    );
  }
}
