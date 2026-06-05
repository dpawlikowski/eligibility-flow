import { z } from "zod";

/**
 * Validation schemas — the single source of truth for form-answer shapes.
 *
 * Each step has its own schema so the flow can validate incrementally.
 * `FlowAnswersSchema` is the merged schema the server re-validates against
 * before persisting (never trust the client).
 *
 * Types are derived with `z.infer` so the schema and the TypeScript type
 * can never drift apart.
 */

// Each word must start with a Unicode uppercase letter (handles Polish, accented, etc.)
const FULL_NAME_RE = /^(\p{Lu}[\p{L}'-]*)(\s+\p{Lu}[\p{L}'-]*)+$/u;

// Allows +, digits, spaces, hyphens, parentheses, dots; 7–15 actual digits
const isValidPhone = (val: string) => {
  const digits = val.replace(/\D/g, "");
  return (
    /^[+\d(][\d\s\-().]*$/.test(val) &&
    digits.length >= 7 &&
    digits.length <= 15
  );
};

export const ContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .refine(
      (val) => FULL_NAME_RE.test(val),
      "Enter your first and last name — each word must start with a capital letter",
    ),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required")
    .email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .refine(isValidPhone, "Enter a valid phone number with 7–15 digits"),
});

export const UserTypeSchema = z.object({
  userType: z.enum(["self", "caregiver", "other"], {
    errorMap: () => ({ message: "Please select who this is for" }),
  }),
});

export const QuestionsSchema = z.object({
  ageGroup: z.enum(["under18", "18-65", "over65"], {
    errorMap: () => ({ message: "Please select an age group" }),
  }),
  primaryNeed: z.enum(["mobility", "cognitive", "medical", "independence"], {
    errorMap: () => ({ message: "Please select a primary need" }),
  }),
  budgetRange: z.enum(["low", "medium", "high"], {
    errorMap: () => ({ message: "Please select a budget range" }),
  }),
});

export const ConsentSchema = z.object({
  consent: z.literal(true, {
    errorMap: () => ({ message: "You must agree to be contacted to continue" }),
  }),
});

/** Full set of answers — used by the server action on final submit. */
export const FlowAnswersSchema = ContactSchema.merge(UserTypeSchema)
  .merge(QuestionsSchema)
  .merge(ConsentSchema);

// Inferred types — import these everywhere instead of redefining shapes.
export type ContactData = z.infer<typeof ContactSchema>;
export type UserTypeData = z.infer<typeof UserTypeSchema>;
export type QuestionsData = z.infer<typeof QuestionsSchema>;
export type FlowAnswers = z.infer<typeof FlowAnswersSchema>;

/**
 * Flatten a ZodError into a simple { field: message } map for the reducer.
 * Only the first message per field is kept (enough for inline display).
 */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const flat = error.flatten().fieldErrors;
  const out: Record<string, string> = {};
  for (const [key, messages] of Object.entries(flat)) {
    if (messages && messages.length > 0) out[key] = messages[0]!;
  }
  return out;
}
