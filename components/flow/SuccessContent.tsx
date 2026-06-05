"use client";

import {
  Box,
  Card,
  CardBody,
  Heading,
  Text,
  Icon,
  VStack,
} from "@chakra-ui/react";
import { CheckCircleIcon } from "@chakra-ui/icons";

export function SuccessContent() {
  return (
    <Box maxW="520px" mx="auto">
      <Card>
        <CardBody>
          <VStack spacing={4} py={6} textAlign="center">
            <Icon as={CheckCircleIcon} boxSize={12} color="teal.500" />
            <Heading size="lg">Request submitted</Heading>
            <Text color="gray.600">
              Thanks — your eligibility request has been received. Our team will
              be in touch using the contact details you provided.
            </Text>
          </VStack>
        </CardBody>
      </Card>
    </Box>
  );
}
