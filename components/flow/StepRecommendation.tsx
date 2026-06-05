"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Card,
  CardBody,
  CardHeader,
  Flex,
  Heading,
  Spinner,
  Text,
  List,
  ListItem,
  ListIcon,
  Checkbox,
  Alert,
  AlertIcon,
  VStack,
  Divider,
} from "@chakra-ui/react";
import { CheckCircleIcon } from "@chakra-ui/icons";
import { submitFlow } from "@/actions/submit";
import { initialSubmitState } from "@/lib/submitState";
import { getRecommendation } from "@/lib/recommendation";
import type { FlowState } from "@/lib/flowReducer";
import type { FlowAnswers } from "@/lib/schemas";
import { SubmitButton } from "./SubmitButton";

/**
 * Step 4 — show the recommendation (computed client-side for instant
 * preview), capture consent, and submit via a Server Action wired through
 * useActionState. The server recomputes the recommendation before saving, so
 * the client preview is never trusted.
 */
export function StepRecommendation({ state }: { state: FlowState }) {
  const router = useRouter();
  const [consent, setConsent] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const [formState, formAction] = useActionState(submitFlow, initialSubmitState);

  // Safe: we only reach step 4 after steps 1–3 validated.
  const answers = state.answers as FlowAnswers;
  const recommendation = getRecommendation(answers);

  useEffect(() => {
    if (formState.status === "success") {
      setNavigating(true);
      router.push("/flow/success");
    }
  }, [formState.status, router]);

  if (navigating) {
    return (
      <Flex justify="center" align="center" minH="200px" direction="column" gap={4}>
        <Spinner size="xl" color="teal.500" thickness="4px" />
        <Text color="gray.500" fontSize="sm">Redirecting…</Text>
      </Flex>
    );
  }

  return (
    <VStack spacing={5} align="stretch">
      <Card variant="outline">
        <CardHeader pb={0}>
          <Text fontSize="sm" color="teal.600" fontWeight="semibold">
            YOUR RECOMMENDATION
          </Text>
          <Heading size="md" mt={1}>
            {recommendation.title}
          </Heading>
        </CardHeader>
        <CardBody>
          <Text color="gray.700">{recommendation.description}</Text>
          <Text fontWeight="medium" mt={4} mb={2}>
            Next steps
          </Text>
          <List spacing={2}>
            {recommendation.nextSteps.map((s) => (
              <ListItem key={s}>
                <ListIcon as={CheckCircleIcon} color="teal.500" />
                {s}
              </ListItem>
            ))}
          </List>

          <Divider my={4} />

          <Box bg="gray.50" p={3} borderRadius="md">
            <Text fontSize="sm" fontWeight="medium" mb={1}>
              Your details
            </Text>
            <Text fontSize="sm" color="gray.600">
              {answers.name} · {answers.email} · {answers.phone}
            </Text>
          </Box>
        </CardBody>
      </Card>

      <form action={formAction}>
        {/* Carry the validated answers to the server action via hidden fields. */}
        <input type="hidden" name="name" value={answers.name} />
        <input type="hidden" name="email" value={answers.email} />
        <input type="hidden" name="phone" value={answers.phone} />
        <input type="hidden" name="userType" value={answers.userType} />
        <input type="hidden" name="ageGroup" value={answers.ageGroup} />
        <input type="hidden" name="primaryNeed" value={answers.primaryNeed} />
        <input type="hidden" name="budgetRange" value={answers.budgetRange} />
        <input type="hidden" name="consent" value={String(consent)} />

        <VStack spacing={4} align="stretch">
          <Checkbox
            isChecked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          >
            I agree to be contacted about my eligibility assessment.
          </Checkbox>

          {formState.status === "error" && (
            <Alert status="error" borderRadius="md" fontSize="sm">
              <AlertIcon />
              {formState.error}
            </Alert>
          )}

          <SubmitButton disabled={!consent} />
        </VStack>
      </form>
    </VStack>
  );
}
