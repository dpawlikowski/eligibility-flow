"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { startRegistration } from "@simplewebauthn/browser";
import {
  Button,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  VStack,
  Alert,
  AlertIcon,
} from "@chakra-ui/react";
import type { ApiResponse } from "@/lib/types";

/**
 * Drives the WebAuthn registration ceremony from the browser:
 *   1. POST email -> /register/options to get a challenge
 *   2. startRegistration() prompts the platform authenticator
 *   3. POST the attestation -> /register/verify
 *   4. on success the session cookie is set; route to /flow
 */
export function RegisterButton() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address");
      return;
    }

    setLoading(true);
    try {
      const optionsRes = await fetch("/api/passkeys/register/options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: email }),
      });
      const optionsJson: ApiResponse = await optionsRes.json();
      if (!optionsJson.success) throw new Error(optionsJson.error);

      // Browser <-> authenticator. Throws if the user cancels.
      const attestation = await startRegistration({
        optionsJSON: optionsJson.data as never,
      });

      const verifyRes = await fetch("/api/passkeys/register/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attestation),
      });
      const verifyJson: ApiResponse = await verifyRes.json();
      if (!verifyJson.success) throw new Error(verifyJson.error);

      // Keep loading=true — spinner stays visible while Next.js renders
      // the protected layout and /flow page. Component unmounts on arrival.
      router.push("/flow");
    } catch (err) {
      // Includes user cancellation and any verification failure.
      setError(
        err instanceof Error ? err.message : "Registration failed — try again",
      );
      setLoading(false);
    }
  }

  return (
    <VStack spacing={4} align="stretch">
      <FormControl isInvalid={!!error}>
        <FormLabel htmlFor="reg-email">Email address</FormLabel>
        <Input
          id="reg-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="username webauthn"
        />
        <FormErrorMessage>{error}</FormErrorMessage>
      </FormControl>

      <Button
        colorScheme="teal"
        onClick={handleRegister}
        isLoading={loading}
        loadingText="Creating passkey…"
      >
        Create passkey
      </Button>

      <Alert status="info" fontSize="sm" borderRadius="md">
        <AlertIcon />
        You&apos;ll be asked to use your device&apos;s biometrics or PIN. No
        password required.
      </Alert>
    </VStack>
  );
}
