"use client";

import { Alert, AlertIcon, Box, Button, VStack } from "@chakra-ui/react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Box maxW="480px" mx="auto" mt={16} px={4}>
      <VStack spacing={4} align="stretch">
        <Alert status="error" borderRadius="md">
          <AlertIcon />
          {error.message || "Something went wrong."}
        </Alert>
        <Button colorScheme="teal" onClick={reset}>
          Try again
        </Button>
      </VStack>
    </Box>
  );
}
