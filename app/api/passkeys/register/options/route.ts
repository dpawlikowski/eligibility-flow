import { NextResponse } from "next/server";
import { generateRegistrationOptions } from "@simplewebauthn/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { rpID, rpName } from "@/lib/webauthn";
import type { ApiResponse } from "@/lib/types";

/**
 * POST /api/passkeys/register/options
 *
 * Step 1 of the registration ceremony. Generates a one-time challenge and
 * the public-key creation options the browser passes to the authenticator.
 * The challenge is stashed in the (encrypted) session and verified later.
 */

const BodySchema = z.object({
  username: z.string().trim().email("A valid email is required"),
});

export async function POST(req: Request) {
  try {
    const parsed = BodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "A valid email is required" },
        { status: 400 },
      );
    }
    const { username } = parsed.data;

    // Exclude any credentials the user already registered so the browser
    // won't prompt to create a duplicate passkey for the same account.
    const existing = db.getUserByUsername(username);
    const excludeCredentials = existing
      ? db.getCredentialsByUserId(existing.id).map((c) => ({
          id: c.credentialId,
          transports: c.transports as
            | ("usb" | "ble" | "nfc" | "internal" | "hybrid")[]
            | undefined,
        }))
      : [];

    const options = await generateRegistrationOptions({
      rpName,
      rpID,
      userName: username,
      attestationType: "none",
      excludeCredentials,
      authenticatorSelection: {
        residentKey: "preferred",
        userVerification: "preferred",
      },
    });

    // Persist challenge + the username we're registering for the verify step.
    const session = await getSession();
    session.challenge = options.challenge;
    session.challengeCreatedAt = Date.now();
    session.pendingUsername = username;
    await session.save();

    return NextResponse.json<ApiResponse<typeof options>>({
      success: true,
      data: options,
    });
  } catch (err) {
    console.error("[register/options]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Could not start registration" },
      { status: 500 },
    );
  }
}
