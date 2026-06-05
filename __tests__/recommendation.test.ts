import { describe, it, expect } from "vitest";
import { getRecommendation } from "@/lib/recommendation";
import type { FlowAnswers } from "@/lib/schemas";

const base: FlowAnswers = {
  name: "Test User",
  email: "test@example.com",
  phone: "07700900000",
  userType: "self",
  ageGroup: "18-65",
  primaryNeed: "mobility",
  budgetRange: "medium",
  consent: true,
};

describe("getRecommendation", () => {
  it("returns a recommendation with all required fields", () => {
    const r = getRecommendation(base);
    expect(r.id).toBeTruthy();
    expect(r.title).toBeTruthy();
    expect(r.description).toBeTruthy();
    expect(r.nextSteps.length).toBeGreaterThan(0);
  });

  it("upgrades to the premium package for high-budget mobility", () => {
    const r = getRecommendation({ ...base, primaryNeed: "mobility", budgetRange: "high" });
    expect(r.id).toBe("premium-mobility");
  });

  it("returns standard mobility when budget is not high", () => {
    const r = getRecommendation({ ...base, primaryNeed: "mobility", budgetRange: "low" });
    expect(r.id).toBe("standard-mobility");
  });

  it("routes cognitive needs to the cognitive program", () => {
    const r = getRecommendation({ ...base, primaryNeed: "cognitive" });
    expect(r.id).toBe("cognitive-support");
  });

  it("routes caregivers to the caregiver bundle", () => {
    const r = getRecommendation({
      ...base,
      userType: "caregiver",
      primaryNeed: "medical",
    });
    expect(r.id).toBe("caregiver-bundle");
  });

  it("routes over-65 independence to the senior plan", () => {
    const r = getRecommendation({
      ...base,
      ageGroup: "over65",
      primaryNeed: "independence",
    });
    expect(r.id).toBe("senior-independence");
  });

  it("falls back to the general assessment", () => {
    const r = getRecommendation({
      ...base,
      userType: "self",
      ageGroup: "18-65",
      primaryNeed: "medical",
    });
    expect(r.id).toBe("general-wellness");
  });
});
