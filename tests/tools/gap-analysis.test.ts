import { describe, it, expect } from "vitest";
import type { GapReport } from "../../src/types/index.js";

describe("gap_analysis", () => {
  it("should return a gap report for a valid framework", async () => {
    const { gapAnalysis } = await import("../../src/tools/gap-analysis.js");
    const result = gapAnalysis({
      frameworkId: "nist-csf",
      existingPolicies: ["access-control", "incident-response"],
    });
    expect(result.frameworkId).toBe("nist-csf");
    expect(result.frameworkName).toBeTruthy();
    expect(result.totalControls).toBeGreaterThan(0);
  });

  it("should throw for an unknown framework", async () => {
    const { gapAnalysis } = await import("../../src/tools/gap-analysis.js");
    expect(() =>
      gapAnalysis({ frameworkId: "unknown", existingPolicies: [] })
    ).toThrow();
  });

  it("should report 0% coverage when no policies exist", async () => {
    const { gapAnalysis } = await import("../../src/tools/gap-analysis.js");
    const result = gapAnalysis({
      frameworkId: "nist-csf",
      existingPolicies: [],
    });
    expect(result.coveragePercentage).toBe(0);
    expect(result.coveredControls).toBe(0);
    expect(result.gaps.length).toBeGreaterThan(0);
  });

  it("should report higher coverage when more policies exist", async () => {
    const { gapAnalysis } = await import("../../src/tools/gap-analysis.js");
    const few = gapAnalysis({
      frameworkId: "nist-csf",
      existingPolicies: ["access-control"],
    });
    const many = gapAnalysis({
      frameworkId: "nist-csf",
      existingPolicies: [
        "access-control",
        "incident-response",
        "data-classification",
        "information-security",
        "vulnerability-management",
      ],
    });
    expect(many.coveragePercentage).toBeGreaterThan(few.coveragePercentage);
    expect(many.coveredControls).toBeGreaterThan(few.coveredControls);
  });

  it("should include recommendations in the report", async () => {
    const { gapAnalysis } = await import("../../src/tools/gap-analysis.js");
    const result = gapAnalysis({
      frameworkId: "soc2",
      existingPolicies: ["access-control"],
    });
    expect(result.recommendations.length).toBeGreaterThan(0);
  });

  it("should include priority levels on gap items", async () => {
    const { gapAnalysis } = await import("../../src/tools/gap-analysis.js");
    const result = gapAnalysis({
      frameworkId: "iso27001",
      existingPolicies: [],
    });
    const validPriorities = ["critical", "high", "medium", "low"];
    for (const gap of result.gaps) {
      expect(validPriorities).toContain(gap.priority);
      expect(gap.controlId).toBeTruthy();
      expect(gap.recommendedPolicy).toBeTruthy();
    }
  });
});
