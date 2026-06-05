import Link from "next/link";
import {
  Box,
  Card,
  CardBody,
  CardHeader,
  Heading,
  Text,
  Link as ChakraLink,
} from "@chakra-ui/react";
import { LoginButton } from "@/components/passkey/LoginButton";

export const metadata = { title: "Sign in — Eligibility Flow" };

export default function LoginPage() {
  return (
    <Box maxW="420px" mx="auto" mt={{ base: 12, md: 24 }} px={4}>
      <Card>
        <CardHeader pb={0}>
          <Heading size="lg">Welcome back</Heading>
          <Text color="gray.600" mt={2}>
            Sign in with your passkey to continue.
          </Text>
        </CardHeader>
        <CardBody>
          <LoginButton />
          <Text mt={6} fontSize="sm" color="gray.600">
            No account yet?{" "}
            <ChakraLink as={Link} href="/register" color="teal.600">
              Create a passkey
            </ChakraLink>
          </Text>
        </CardBody>
      </Card>
    </Box>
  );
}
