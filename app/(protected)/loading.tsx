"use client";

import { Flex, Spinner, Text } from "@chakra-ui/react";

/**
 * Suspense fallback for every route under (protected).
 * Shown while the protected layout (session decrypt + auth check) and
 * the page below it are being rendered server-side. This covers the
 * gap between router.push("/flow") completing the passkey ceremony and
 * the actual /flow page appearing.
 */
export default function ProtectedLoading() {
  return (
    <Flex
      justify="center"
      align="center"
      minH="60vh"
      direction="column"
      gap={4}
    >
      <Spinner size="xl" color="teal.500" thickness="4px" />
      <Text color="gray.500" fontSize="sm">
        Loading…
      </Text>
    </Flex>
  );
}
