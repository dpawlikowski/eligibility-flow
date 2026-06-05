"use server";

import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { FlowAnswersSchema } from "@/lib/schemas";
import { getRecommendation } from "@/lib/recommendation";
import {
  initialSubmitState,
  type SubmitState,
} from "@/lib/submitState";

/**
 * Server Action: final submission of the eligibility flow.
 *
 * Signature is `(prevState, formData)` so it can be driven by React 19's
 * useActionState. The action:
 *   1. confirms the caller is authenticated (third auth layer)
 *   2. re-validates ALL answers server-side (never trust the client)
 *   3. computes the recommendation and persists the submission
 *
 * Returns a small result object the client renders (success / error).
 */

export async function submitFlow(
  _prevState: SubmitState,
  formData: FormData,
): Promise<SubmitState> {
  const session = await getSession();
  if (!session.userId) {
    return { ...initialSubmitState, status: "error", error: "Not signed in" };
  }

  // FormData values are strings; coerce the checkbox to a real boolean
  // before validation so `z.literal(true)` can do its job.
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const candidate = {
    ...raw,
    consent: raw.consent === "true" || raw.consent === "on",
  };

  const parsed = FlowAnswersSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      ...initialSubmitState,
      status: "error",
      error: "Please complete all fields and accept consent.",
    };
  }

  const recommendation = getRecommendation(parsed.data);
  const id = crypto.randomUUID();

  db.saveSubmission({
    id,
    userId: session.userId,
    answers: parsed.data,
    recommendation,
    submittedAt: Date.now(),
  });

  return {
    status: "success",
    error: null,
    recommendation,
    submissionId: id,
  };
}
