"use client";

import {
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  VStack,
} from "@chakra-ui/react";
import type { Dispatch } from "react";
import type { FlowAction, FlowState } from "@/lib/flowReducer";

/**
 * Step 1 — contact details. Each field dispatches UPDATE_FIELD to the
 * reducer; errors are read back from reducer state for inline display.
 */
export function StepContact({
  state,
  dispatch,
}: {
  state: FlowState;
  dispatch: Dispatch<FlowAction>;
}) {
  const { answers, errors } = state;

  return (
    <VStack spacing={4} align="stretch">
      <FormControl isInvalid={!!errors.name} isRequired>
        <FormLabel htmlFor="name">Full name</FormLabel>
        <Input
          id="name"
          value={answers.name ?? ""}
          onChange={(e) =>
            dispatch({ type: "UPDATE_FIELD", field: "name", value: e.target.value })
          }
          onBlur={() => dispatch({ type: "TOUCH_FIELD", field: "name" })}
          autoComplete="name"
          placeholder="Jan Kowalski"
        />
        <FormErrorMessage>{errors.name}</FormErrorMessage>
      </FormControl>

      <FormControl isInvalid={!!errors.email} isRequired>
        <FormLabel htmlFor="email">Email address</FormLabel>
        <Input
          id="email"
          type="email"
          value={answers.email ?? ""}
          onChange={(e) =>
            dispatch({ type: "UPDATE_FIELD", field: "email", value: e.target.value })
          }
          onBlur={() => dispatch({ type: "TOUCH_FIELD", field: "email" })}
          autoComplete="email"
        />
        <FormErrorMessage>{errors.email}</FormErrorMessage>
      </FormControl>

      <FormControl isInvalid={!!errors.phone} isRequired>
        <FormLabel htmlFor="phone">Phone number</FormLabel>
        <Input
          id="phone"
          type="tel"
          value={answers.phone ?? ""}
          onChange={(e) =>
            dispatch({ type: "UPDATE_FIELD", field: "phone", value: e.target.value })
          }
          onBlur={() => dispatch({ type: "TOUCH_FIELD", field: "phone" })}
          autoComplete="tel"
          placeholder="+48 123 456 789"
        />
        <FormErrorMessage>{errors.phone}</FormErrorMessage>
      </FormControl>
    </VStack>
  );
}
