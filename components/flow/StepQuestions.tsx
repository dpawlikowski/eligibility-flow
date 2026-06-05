"use client";

import {
  FormControl,
  FormLabel,
  FormErrorMessage,
  Select,
  VStack,
} from "@chakra-ui/react";
import type { Dispatch } from "react";
import type { FlowAction, FlowState } from "@/lib/flowReducer";
import type { FlowAnswers } from "@/lib/schemas";

const AGE_GROUPS = [
  { value: "under18", label: "Under 18" },
  { value: "18-65", label: "18–65" },
  { value: "over65", label: "Over 65" },
];
const PRIMARY_NEEDS = [
  { value: "mobility", label: "Mobility support" },
  { value: "cognitive", label: "Cognitive support" },
  { value: "medical", label: "Medical management" },
  { value: "independence", label: "Independent living" },
];
const BUDGETS = [
  { value: "low", label: "Under £500 / month" },
  { value: "medium", label: "£500–£2000 / month" },
  { value: "high", label: "Over £2000 / month" },
];

/** Step 3 — the eligibility questions that drive the recommendation. */
export function StepQuestions({
  state,
  dispatch,
}: {
  state: FlowState;
  dispatch: Dispatch<FlowAction>;
}) {
  const { answers, errors } = state;

  const update = (field: keyof FlowAnswers, value: string) =>
    dispatch({ type: "UPDATE_FIELD", field, value });

  return (
    <VStack spacing={4} align="stretch">
      <FormControl isInvalid={!!errors.ageGroup} isRequired>
        <FormLabel htmlFor="ageGroup">Age group</FormLabel>
        <Select
          id="ageGroup"
          placeholder="Select…"
          value={answers.ageGroup ?? ""}
          onChange={(e) => update("ageGroup", e.target.value)}
        >
          {AGE_GROUPS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <FormErrorMessage>{errors.ageGroup}</FormErrorMessage>
      </FormControl>

      <FormControl isInvalid={!!errors.primaryNeed} isRequired>
        <FormLabel htmlFor="primaryNeed">Primary need</FormLabel>
        <Select
          id="primaryNeed"
          placeholder="Select…"
          value={answers.primaryNeed ?? ""}
          onChange={(e) => update("primaryNeed", e.target.value)}
        >
          {PRIMARY_NEEDS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <FormErrorMessage>{errors.primaryNeed}</FormErrorMessage>
      </FormControl>

      <FormControl isInvalid={!!errors.budgetRange} isRequired>
        <FormLabel htmlFor="budgetRange">Monthly budget</FormLabel>
        <Select
          id="budgetRange"
          placeholder="Select…"
          value={answers.budgetRange ?? ""}
          onChange={(e) => update("budgetRange", e.target.value)}
        >
          {BUDGETS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <FormErrorMessage>{errors.budgetRange}</FormErrorMessage>
      </FormControl>
    </VStack>
  );
}
