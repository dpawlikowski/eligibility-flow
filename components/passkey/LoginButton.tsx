"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { startAuthentication } from "@simplewebauthn/browser";
import { Button, VStack, Alert, AlertIcon } from "@chakra-ui/react";
import type { ApiResponse } from "@/lib/types";

/**
 * Drives the WebAuthn authentication ceremony. Uses the usernameless flow:
 * the platform offers whichever discoverable passkey matches this origin.
 */
export function LoginButton() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError(null);
    setLoading(true);
    try {
      const optionsRes = await fetch("/api/passkeys/authenticate/options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const optionsJson: ApiResponse = await optionsRes.json();
      if (!optionsJson.success) throw new Error(optionsJson.error);

      const assertion = await startAuthentication({
        optionsJSON: optionsJson.data as never,
      });

      const verifyRes = await fetch("/api/passkeys/authenticate/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(assertion),
      });
      const verifyJson: ApiResponse = await verifyRes.json();
      if (!verifyJson.success) throw new Error(verifyJson.error);

      // Keep loading=true — spinner stays visible while Next.js renders
      // the protected layout and /flow page. Component unmounts on arrival.
      router.push("/flow");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Sign-in failed — try again",
      );
      setLoading(false);
    }
  }

  return (
    <VStack spacing={4} align="stretch">
      <Button
        colorScheme="teal"
        onClick={handleLogin}
        isLoading={loading}
        loadingText="Signing in…"
      >
        Sign in with passkey
      </Button>

      {error && (
        <Alert status="error" fontSize="sm" borderRadius="md">
          <AlertIcon />
          {error}
        </Alert>
      )}
    </VStack>
  );
}
