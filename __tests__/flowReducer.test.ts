import { describe, it, expect } from "vitest";
import {
  flowReducer,
  initialFlowState,
  type FlowState,
} from "@/lib/flowReducer";

describe("flowReducer", () => {
  it("updates a field and clears that field's error", () => {
    const start: FlowState = {
      ...initialFlowState,
      errors: { name: "Name is required" },
    };
    const next = flowReducer(start, {
      type: "UPDATE_FIELD",
      field: "name",
      value: "Ada",
    });
    expect(next.answers.name).toBe("Ada");
    expect(next.errors.name).toBe("");
  });

  it("blocks NEXT_STEP and records errors when step 1 is invalid", () => {
    const next = flowReducer(initialFlowState, { type: "NEXT_STEP" });
    expect(next.step).toBe(1); // did not advance
    expect(next.errors.name).toBeTruthy();
    expect(next.errors.email).toBeTruthy();
    expect(next.errors.phone).toBeTruthy();
  });

  it("advances from step 1 when contact details are valid", () => {
    let state: FlowState = initialFlowState;
    state = flowReducer(state, { type: "UPDATE_FIELD", field: "name", value: "Ada Lovelace" });
    state = flowReducer(state, {
      type: "UPDATE_FIELD",
      field: "email",
      value: "ada@example.com",
    });
    state = flowReducer(state, {
      type: "UPDATE_FIELD",
      field: "phone",
      value: "07700900000",
    });
    state = flowReducer(state, { type: "NEXT_STEP" });
    expect(state.step).toBe(2);
    expect(Object.keys(state.errors)).toHaveLength(0);
  });

  it("never advances past step 4 or below step 1", () => {
    const atFour: FlowState = { ...initialFlowState, step: 4 };
    expect(flowReducer(atFour, { type: "NEXT_STEP" }).step).toBe(4);

    const atOne: FlowState = { ...initialFlowState, step: 1 };
    expect(flowReducer(atOne, { type: "PREV_STEP" }).step).toBe(1);
  });

  it("TOUCH_FIELD sets error for an invalid field without touching others", () => {
    const state: FlowState = { ...initialFlowState, errors: { email: "bad email" } };
    const next = flowReducer(state, { type: "TOUCH_FIELD", field: "name" });
    expect(next.errors.name).toBeTruthy();
    expect(next.errors.email).toBe("bad email"); // untouched
  });

  it("TOUCH_FIELD clears error when field becomes valid", () => {
    let state: FlowState = {
      ...initialFlowState,
      answers: { name: "Ada Lovelace" },
      errors: { name: "Enter your first and last name" },
    };
    state = flowReducer(state, { type: "TOUCH_FIELD", field: "name" });
    expect(state.errors.name).toBe("");
  });

  it("PREV_STEP clears errors", () => {
    const state: FlowState = {
      ...initialFlowState,
      step: 2,
      errors: { userType: "Please select" },
    };
    const next = flowReducer(state, { type: "PREV_STEP" });
    expect(next.step).toBe(1);
    expect(Object.keys(next.errors)).toHaveLength(0);
  });
});
