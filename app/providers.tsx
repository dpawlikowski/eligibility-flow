"use client";

import { ChakraProvider, extendTheme } from "@chakra-ui/react";

/**
 * Chakra requires a client-side provider (it uses React Context + emotion).
 * Keeping it in its own 'use client' module lets the root layout stay a
 * Server Component while still wrapping the tree in Chakra.
 */

const theme = extendTheme({
  config: { initialColorMode: "light", useSystemColorMode: false },
  styles: {
    global: {
      body: { bg: "gray.50", color: "gray.800" },
    },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return <ChakraProvider theme={theme}>{children}</ChakraProvider>;
}
