"use client";

import { Alert, AlertIcon, Box, Button, VStack } from "@chakra-ui/react";
import { useRouter } from "next/navigation";

export default function FlowError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  return (
    <Box maxW="520px" mx="auto">
      <VStack spacing={4} align="stretch">
        <Alert status="error" borderRadius="md">
          <AlertIcon />
          {error.message || "Something went wrong in the eligibility flow."}
        </Alert>
        <Button colorScheme="teal" onClick={reset}>
          Try again
        </Button>
        <Button variant="ghost" onClick={() => router.push("/login")}>
          Return to login
        </Button>
      </VStack>
    </Box>
  );
}
