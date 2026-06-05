import { redirect } from "next/navigation";
import { Box, Flex, Heading, Spacer, Text } from "@chakra-ui/react";
import { getSession } from "@/lib/session";

/**
 * Layout for every route under (protected).
 *
 * This is the SECOND, authoritative auth check (middleware was the first).
 * It runs on the Node runtime, fully decrypts the iron-session cookie, and
 * redirects if there's no real user. Because it doesn't trust middleware, a
 * middleware bypass (e.g. CVE-2025-29927) still can't reach protected data.
 */
export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session.userId) redirect("/login");

  return (
    <Box>
      <Flex
        as="header"
        align="center"
        px={6}
        py={4}
        borderBottomWidth="1px"
        bg="white"
      >
        <Heading size="sm">Eligibility Flow</Heading>
        <Spacer />
        <Text fontSize="sm" color="gray.600">
          {session.username}
        </Text>
      </Flex>
      <Box as="main" px={4} py={{ base: 8, md: 12 }}>
        {children}
      </Box>
    </Box>
  );
}
