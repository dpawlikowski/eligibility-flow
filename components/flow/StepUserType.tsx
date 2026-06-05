"use client";

import {
  FormControl,
  FormErrorMessage,
  Radio,
  RadioGroup,
  Stack,
  Text,
  Box,
} from "@chakra-ui/react";
import type { Dispatch } from "react";
import type { FlowAction, FlowState } from "@/lib/flowReducer";

const OPTIONS = [
  { value: "self", label: "For myself", hint: "I'm looking for support for my own needs" },
  { value: "caregiver", label: "For someone I care for", hint: "I'm supporting a family member or loved one" },
  { value: "other", label: "Other", hint: "A different situation" },
] as const;

/** Step 2 — who the request is for. */
export function StepUserType({
  state,
  dispatch,
}: {
  state: FlowState;
  dispatch: Dispatch<FlowAction>;
}) {
  const { answers, errors } = state;

  return (
    <FormControl isInvalid={!!errors.userType} isRequired>
      <RadioGroup
        value={answers.userType ?? ""}
        onChange={(value) =>
          dispatch({ type: "UPDATE_FIELD", field: "userType", value })
        }
      >
        <Stack spacing={3}>
          {OPTIONS.map((opt) => (
            <Box
              key={opt.value}
              borderWidth="1px"
              borderRadius="md"
              p={3}
              _hover={{ borderColor: "teal.300" }}
            >
              <Radio value={opt.value}>
                <Text fontWeight="medium">{opt.label}</Text>
                <Text fontSize="sm" color="gray.600">
                  {opt.hint}
                </Text>
              </Radio>
            </Box>
          ))}
        </Stack>
      </RadioGroup>
      <FormErrorMessage>{errors.userType}</FormErrorMessage>
    </FormControl>
  );
}
