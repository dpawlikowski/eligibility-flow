"use client";

import { useReducer } from "react";
import {
  Box,
  Button,
  ButtonGroup,
  Card,
  CardBody,
  Heading,
  Progress,
  Spacer,
} from "@chakra-ui/react";
import { flowReducer, initialFlowState, isStepValid } from "@/lib/flowReducer";
import { StepContact } from "./StepContact";
import { StepUserType } from "./StepUserType";
import { StepQuestions } from "./StepQuestions";
import { StepRecommendation } from "./StepRecommendation";
import styles from "@/styles/FlowForm.module.css";

/**
 * Multi-step form orchestrator.
 *
 * Holds the entire form as one reducer-managed state machine. Steps 1–3 are
 * controlled inputs that dispatch UPDATE_FIELD and advance via NEXT_STEP
 * (which validates with Zod). Step 4 hands off to a Server Action through
 * useActionState (inside StepRecommendation).
 */

const STEP_TITLES: Record<number, string> = {
  1: "Contact details",
  2: "Who is this for?",
  3: "A few questions",
  4: "Your recommendation",
};

export function FlowForm() {
  const [state, dispatch] = useReducer(flowReducer, initialFlowState);
  const { step, answers, errors } = state;
  const canAdvance = isStepValid(step, answers) && Object.values(errors).every((e) => !e);

  return (
    <Box className={styles.wizard}>
      <div className={styles.header}>
        <span className={styles.stepLabel}>{STEP_TITLES[step]}</span>
        <span className={styles.stepCount}>Step {step} of 4</span>
      </div>
      <Progress
        value={(step / 4) * 100}
        size="sm"
        colorScheme="teal"
        borderRadius="full"
        mb={6}
        aria-label={`Progress: step ${step} of 4`}
      />

      <Card>
        <CardBody>
          <Heading size="md" mb={4}>
            {STEP_TITLES[step]}
          </Heading>

          {step === 1 && <StepContact state={state} dispatch={dispatch} />}
          {step === 2 && <StepUserType state={state} dispatch={dispatch} />}
          {step === 3 && <StepQuestions state={state} dispatch={dispatch} />}
          {step === 4 && <StepRecommendation state={state} />}

          {step < 4 && (
            <ButtonGroup mt={6} width="full">
              <Button
                variant="ghost"
                onClick={() => dispatch({ type: "PREV_STEP" })}
                isDisabled={step === 1}
              >
                Back
              </Button>
              <Spacer />
              <Button
                colorScheme="teal"
                onClick={() => dispatch({ type: "NEXT_STEP" })}
                isDisabled={!canAdvance}
              >
                Continue
              </Button>
            </ButtonGroup>
          )}

          {step === 4 && (
            <Button
              mt={4}
              variant="ghost"
              onClick={() => dispatch({ type: "PREV_STEP" })}
            >
              Back
            </Button>
          )}
        </CardBody>
      </Card>
    </Box>
  );
}
