import { describe, it, expect } from "vitest";
import type { CrossReference } from "../../src/types/index.js";

describe("get_policy_crossrefs", () => {
  it("should return cross-references for a valid policy type", async () => {
    const { getPolicyCrossrefs } = await import("../../src/tools/crossrefs.js");
    const result = getPolicyCrossrefs({ policyType: "incident-response" });
    expect(result.policyType).toBe("incident-response");
    expect(result.policyName).toBeTruthy();
    expect(result.references).toBeInstanceOf(Array);
    expect(result.referencedBy).toBeInstanceOf(Array);
  });

  it("should throw for an unknown policy type", async () => {
    const { getPolicyCrossrefs } = await import("../../src/tools/crossrefs.js");
    expect(() => getPolicyCrossrefs({ policyType: "nonexistent" })).toThrow();
  });

  it("information-security should reference most other policies", async () => {
    const { getPolicyCrossrefs } = await import("../../src/tools/crossrefs.js");
    const result = getPolicyCrossrefs({ policyType: "information-security" });
    expect(result.references.length).toBeGreaterThan(5);
  });

  it("cross-references should be bidirectional", async () => {
    const { getPolicyCrossrefs } = await import("../../src/tools/crossrefs.js");
    const ir = getPolicyCrossrefs({ policyType: "incident-response" });
    expect(ir.references).toContain("data-classification");
    const dc = getPolicyCrossrefs({ policyType: "data-classification" });
    expect(dc.referencedBy).toContain("incident-response");
  });
});
