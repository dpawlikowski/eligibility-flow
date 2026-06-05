import type { FlowAnswers } from "./schemas";
import type { Recommendation } from "./types";

/**
 * Pure recommendation engine.
 *
 * Given a complete set of answers, returns exactly one recommendation.
 * No side effects, no I/O — which makes it trivial to unit test and safe to
 * call on both the client (to preview) and the server (before persisting).
 *
 * The rules are intentionally simple if/else branches ordered most- to
 * least-specific. This is a lead-generation style flow, not a medical
 * decision tool — no real health data is involved.
 */

const RECOMMENDATIONS = {
  premiumMobility: {
    id: "premium-mobility",
    title: "Premium Mobility Package",
    description:
      "Comprehensive mobility support with premium equipment and priority assessment.",
    nextSteps: [
      "Book an in-home mobility assessment",
      "Review premium equipment options",
      "Set up ongoing support check-ins",
    ],
  },
  standardMobility: {
    id: "standard-mobility",
    title: "Standard Mobility Support",
    description: "Essential mobility aids and guidance tailored to your needs.",
    nextSteps: [
      "Complete a needs assessment",
      "Receive equipment recommendations",
      "Schedule a follow-up call",
    ],
  },
  cognitive: {
    id: "cognitive-support",
    title: "Cognitive Support Program",
    description:
      "Structured cognitive support and daily-living assistance with regular reviews.",
    nextSteps: [
      "Complete a cognitive assessment",
      "Agree a personalised care plan",
      "Start weekly check-ins",
    ],
  },
  caregiver: {
    id: "caregiver-bundle",
    title: "Caregiver Resource Bundle",
    description:
      "Support, training, and resources designed for people caring for someone else.",
    nextSteps: [
      "Complete a caregiver needs assessment",
      "Receive your resource pack",
      "Get matched to a local support group",
    ],
  },
  seniorIndependence: {
    id: "senior-independence",
    title: "Senior Independence Plan",
    description:
      "A tailored plan to support safe, confident independent living at home.",
    nextSteps: [
      "Book a home safety assessment",
      "Set up assistive technology",
      "Schedule a monthly review",
    ],
  },
  general: {
    id: "general-wellness",
    title: "General Wellness Assessment",
    description:
      "A broad assessment to identify your needs and the right next step.",
    nextSteps: [
      "Book an initial consultation",
      "Complete a needs analysis",
      "Receive a personalised plan",
    ],
  },
} as const satisfies Record<string, Recommendation>;

export function getRecommendation(answers: FlowAnswers): Recommendation {
  const { userType, ageGroup, primaryNeed, budgetRange } = answers;

  if (primaryNeed === "mobility") {
    return budgetRange === "high"
      ? RECOMMENDATIONS.premiumMobility
      : RECOMMENDATIONS.standardMobility;
  }

  if (primaryNeed === "cognitive") {
    return RECOMMENDATIONS.cognitive;
  }

  if (userType === "caregiver") {
    return RECOMMENDATIONS.caregiver;
  }

  if (ageGroup === "over65" && primaryNeed === "independence") {
    return RECOMMENDATIONS.seniorIndependence;
  }

  return RECOMMENDATIONS.general;
}
