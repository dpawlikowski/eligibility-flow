import { NextResponse } from "next/server";
import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { rpID } from "@/lib/webauthn";
import type { ApiResponse } from "@/lib/types";

/**
 * POST /api/passkeys/authenticate/options
 *
 * Step 1 of the login ceremony. Issues a fresh challenge. We support a
 * usernameless flow: if no username is supplied we send an empty
 * allowCredentials list and let the platform offer any discoverable passkey.
 */

export async function POST(req: Request) {
  try {
    // Body is optional. { username } narrows allowCredentials if provided.
    let username: string | undefined;
    try {
      const body = await req.json();
      if (body && typeof body.username === "string") username = body.username;
    } catch {
      // no body — usernameless flow
    }

    let allowCredentials:
      | { id: string; transports?: string[] }[]
      | undefined;

    if (username) {
      const user = db.getUserByUsername(username);
      if (user) {
        allowCredentials = db.getCredentialsByUserId(user.id).map((c) => ({
          id: c.credentialId,
          transports: c.transports,
        }));
      }
    }

    const options = await generateAuthenticationOptions({
      rpID,
      userVerification: "preferred",
      allowCredentials: allowCredentials as never,
    });

    const session = await getSession();
    session.challenge = options.challenge;
    session.challengeCreatedAt = Date.now();
    await session.save();

    return NextResponse.json<ApiResponse<typeof options>>({
      success: true,
      data: options,
    });
  } catch (err) {
    console.error("[authenticate/options]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Could not start sign-in" },
      { status: 500 },
    );
  }
}
