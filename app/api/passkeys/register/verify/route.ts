import { NextResponse } from "next/server";
import {
  verifyRegistrationResponse,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { db } from "@/lib/db";
import { getSession, isChallengeExpired } from "@/lib/session";
import { rpID, expectedOrigin } from "@/lib/webauthn";
import type { ApiResponse } from "@/lib/types";

/**
 * POST /api/passkeys/register/verify
 *
 * Step 2 of registration. Verifies the authenticator's attestation against
 * the challenge we issued, then persists the new user + credential and logs
 * the user in. The challenge is single-use and cleared immediately.
 */

export async function POST(req: Request) {
  try {
    const session = await getSession();

    if (isChallengeExpired(session) || !session.pendingUsername) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Challenge expired — please try again" },
        { status: 400 },
      );
    }

    const body = (await req.json()) as RegistrationResponseJSON;

    const verification = await verifyRegistrationResponse({
      response: body,
      expectedChallenge: session.challenge!,
      expectedOrigin,
      expectedRPID: rpID,
      requireUserVerification: false,
    });

    if (!verification.verified || !verification.registrationInfo) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Registration could not be verified" },
        { status: 400 },
      );
    }

    // Reuse an existing user record for this email, or create one.
    const username = session.pendingUsername;
    const user = db.getUserByUsername(username) ?? db.createUser(username);

    const { credential } = verification.registrationInfo;
    db.saveCredential({
      credentialId: credential.id,
      userId: user.id,
      publicKey: credential.publicKey,
      counter: credential.counter,
      transports: body.response.transports,
      createdAt: Date.now(),
    });

    // Single-use challenge — clear it, then establish the session.
    session.challenge = undefined;
    session.challengeCreatedAt = undefined;
    session.pendingUsername = undefined;
    session.userId = user.id;
    session.username = user.username;
    await session.save();

    return NextResponse.json<ApiResponse>({ success: true });
  } catch (err) {
    console.error("[register/verify]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Could not complete registration" },
      { status: 500 },
    );
  }
}
