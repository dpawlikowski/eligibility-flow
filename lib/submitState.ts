import type { Recommendation } from "./types";

/** Client + server action state for the final flow submission. */
export interface SubmitState {
  status: "idle" | "success" | "error";
  error: string | null;
  recommendation: Recommendation | null;
  submissionId: string | null;
}

export const initialSubmitState: SubmitState = {
  status: "idle",
  error: null,
  recommendation: null,
  submissionId: null,
};
