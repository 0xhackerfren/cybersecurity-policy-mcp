import { describe, it, expect } from "vitest";
import type { PolicyTypeSummary } from "../../src/types/index.js";

describe("list_policy_types", () => {
  let result: { policyTypes: PolicyTypeSummary[] };

  it("should be importable and callable", async () => {
    const { listPolicyTypes } = await import("../../src/tools/list-policies.js");
    result = listPolicyTypes();
    expect(result).toBeDefined();
    expect(result.policyTypes).toBeDefined();
  });

  it("should return exactly 12 policy types", async () => {
    const { listPolicyTypes } = await import("../../src/tools/list-policies.js");
    result = listPolicyTypes();
    expect(result.policyTypes).toHaveLength(12);
  });

  it("should include required fields for each policy type", async () => {
    const { listPolicyTypes } = await import("../../src/tools/list-policies.js");
    result = listPolicyTypes();
    for (const pt of result.policyTypes) {
      expect(pt.id).toBeTruthy();
      expect(pt.name).toBeTruthy();
      expect(pt.description).toBeTruthy();
      expect(pt.requiredSections).toBeInstanceOf(Array);
      expect(pt.requiredSections.length).toBeGreaterThan(0);
      expect(pt.frameworkMappings).toBeInstanceOf(Array);
    }
  });

  it("should use kebab-case for policy type IDs", async () => {
    const { listPolicyTypes } = await import("../../src/tools/list-policies.js");
    result = listPolicyTypes();
    const kebabCase = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
    for (const pt of result.policyTypes) {
      expect(pt.id).toMatch(kebabCase);
    }
  });

  it("should be sorted alphabetically by name", async () => {
    const { listPolicyTypes } = await import("../../src/tools/list-policies.js");
    result = listPolicyTypes();
    const names = result.policyTypes.map((pt) => pt.name);
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    expect(names).toEqual(sorted);
  });

  it("should include known policy types", async () => {
    const { listPolicyTypes } = await import("../../src/tools/list-policies.js");
    result = listPolicyTypes();
    const ids = result.policyTypes.map((pt) => pt.id);
    expect(ids).toContain("acceptable-use");
    expect(ids).toContain("incident-response");
    expect(ids).toContain("access-control");
    expect(ids).toContain("data-classification");
    expect(ids).toContain("information-security");
  });
});
