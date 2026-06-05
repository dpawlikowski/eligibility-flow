import {
  ContactSchema,
  UserTypeSchema,
  QuestionsSchema,
  fieldErrors,
  type FlowAnswers,
} from "./schemas";

/**
 * The multi-step form modelled as a finite state machine.
 *
 * Rather than juggling a useState per field, the whole form is one object
 * mutated only through a pure reducer. This keeps transitions explicit and
 * testable, and means "can the user advance?" is answered in one place.
 *
 * Validation lives here too: NEXT_STEP runs the current step's Zod schema and
 * either advances or records field errors. Step 4 (consent + submit) is
 * handled by a Server Action via useActionState, so the reducer stops at
 * "ready to submit".
 */

export type Step = 1 | 2 | 3 | 4;

export interface FlowState {
  step: Step;
  answers: Partial<FlowAnswers>;
  errors: Record<string, string>;
}

export type FlowAction =
  | { type: "UPDATE_FIELD"; field: keyof FlowAnswers; value: unknown }
  | { type: "TOUCH_FIELD"; field: keyof FlowAnswers }
  | { type: "NEXT_STEP" }
  | { type: "PREV_STEP" }
  | { type: "SET_ERRORS"; errors: Record<string, string> };

export const initialFlowState: FlowState = {
  step: 1,
  answers: {},
  errors: {},
};

/** Map each step to the schema that gates leaving it. */
function validateStep(
  step: Step,
  answers: Partial<FlowAnswers>,
): Record<string, string> {
  switch (step) {
    case 1: {
      const r = ContactSchema.safeParse(answers);
      return r.success ? {} : fieldErrors(r.error);
    }
    case 2: {
      const r = UserTypeSchema.safeParse(answers);
      return r.success ? {} : fieldErrors(r.error);
    }
    case 3: {
      const r = QuestionsSchema.safeParse(answers);
      return r.success ? {} : fieldErrors(r.error);
    }
    default:
      return {};
  }
}

const clampStep = (n: number): Step => Math.min(4, Math.max(1, n)) as Step;

/** Pure check — does the current step pass Zod? Used to gate the Continue button. */
export function isStepValid(step: Step, answers: Partial<FlowAnswers>): boolean {
  return Object.keys(validateStep(step, answers)).length === 0;
}

export function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case "UPDATE_FIELD":
      return {
        ...state,
        answers: { ...state.answers, [action.field]: action.value },
        // clear the error for the field being edited
        errors: { ...state.errors, [action.field]: "" },
      };

    case "TOUCH_FIELD": {
      const allErrors = validateStep(state.step, state.answers);
      return {
        ...state,
        errors: { ...state.errors, [action.field]: allErrors[action.field as string] ?? "" },
      };
    }

    case "NEXT_STEP": {
      const errors = validateStep(state.step, state.answers);
      if (Object.keys(errors).length > 0) {
        return { ...state, errors };
      }
      return { ...state, step: clampStep(state.step + 1), errors: {} };
    }

    case "PREV_STEP":
      return { ...state, step: clampStep(state.step - 1), errors: {} };

    case "SET_ERRORS":
      return { ...state, errors: action.errors };

    default:
      return state;
  }
}
