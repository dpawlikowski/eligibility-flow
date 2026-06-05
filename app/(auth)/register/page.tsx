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
import { RegisterButton } from "@/components/passkey/RegisterButton";

export const metadata = { title: "Create account — Eligibility Flow" };

export default function RegisterPage() {
  return (
    <Box maxW="420px" mx="auto" mt={{ base: 12, md: 24 }} px={4}>
      <Card>
        <CardHeader pb={0}>
          <Heading size="lg">Create your account</Heading>
          <Text color="gray.600" mt={2}>
            Register a passkey — secure, phishing-resistant, no password.
          </Text>
        </CardHeader>
        <CardBody>
          <RegisterButton />
          <Text mt={6} fontSize="sm" color="gray.600">
            Already registered?{" "}
            <ChakraLink as={Link} href="/login" color="teal.600">
              Sign in
            </ChakraLink>
          </Text>
        </CardBody>
      </Card>
    </Box>
  );
}
