---
name: testing
description: Vitest unit testing for this project. Use when writing or running tests, adding test coverage, or deciding what to test. Focuses on the pure modules (flowReducer, recommendation) which need no mocks.
---

# Testing

Runner: `vitest`. Config in `vitest.config.ts` (node environment, `@/` alias
mapped to project root). Run with `npm run test` (CI) or `npm run test:watch`.

## What to test

Test the PURE modules first — they need zero mocks and give the most signal:

- `lib/flowReducer.ts` — every action and the validation gates:
  - `UPDATE_FIELD` sets the value and clears that field's error
  - `TOUCH_FIELD` sets error for the touched field only; leaves other errors alone
  - `TOUCH_FIELD` clears the error once the field becomes valid
  - `NEXT_STEP` blocks + records errors on an invalid step
  - `NEXT_STEP` advances on a valid step
  - step never goes above 4 or below 1 (clamping)
  - `PREV_STEP` clears errors
- `lib/recommendation.ts` — assert the id for each branch:
  premium-mobility, standard-mobility, cognitive-support, caregiver-bundle,
  senior-independence, general-wellness.

## What NOT to unit test (here)

- Route handlers and the server action — they touch session/db; an
  integration test with a real request is more valuable than a heavily-mocked
  unit test, and is out of scope for the timebox.
- React components — would need a DOM environment (jsdom) and Testing Library.

## Pattern

```ts
import { describe, it, expect } from "vitest";
import { flowReducer, initialFlowState } from "@/lib/flowReducer";

describe("flowReducer", () => {
  it("advances on a valid step", () => {
    // build state via successive flowReducer calls, then assert .step
  });
});
```

Keep a single, well-typed `base` fixture for `FlowAnswers` and spread overrides
per case (`{ ...base, primaryNeed: "cognitive" }`).

## Tests I would add with more time

- Playwright e2e for the passkey ceremonies using a virtual authenticator.
- Route-handler integration tests (challenge expiry, counter regression,
  unknown credential) against an in-memory session.
- React Testing Library: step gating, inline errors, submit disabled until
  consent.
