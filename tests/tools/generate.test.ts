import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "fs";
import path from "path";
import type { GeneratePolicyOutput } from "../../src/types/tools.js";

const CONTEXT_DIR = path.join(process.cwd(), ".policy-mcp");
const CONTEXT_FILE = path.join(CONTEXT_DIR, "context.json");
let savedContext: string | null = null;

describe("generate_policy", () => {
  beforeAll(() => {
    if (fs.existsSync(CONTEXT_FILE)) {
      savedContext = fs.readFileSync(CONTEXT_FILE, "utf-8");
      fs.unlinkSync(CONTEXT_FILE);
    }
  });

  afterAll(() => {
    if (savedContext !== null) {
      if (!fs.existsSync(CONTEXT_DIR)) fs.mkdirSync(CONTEXT_DIR, { recursive: true });
      fs.writeFileSync(CONTEXT_FILE, savedContext, "utf-8");
    }
  });
  it("should generate a complete policy for a valid type", async () => {
    const { generatePolicy } = await import("../../src/tools/generate.js");
    const result = generatePolicy({ policyType: "acceptable-use" });
    expect(result.policyType).toBe("acceptable-use");
    expect(result.policyName).toBeTruthy();
    expect(result.content).toBeTruthy();
    expect(result.content.length).toBeGreaterThan(100);
  });

  it("should include all required sections in generated content", async () => {
    const { generatePolicy } = await import("../../src/tools/generate.js");
    const result = generatePolicy({ policyType: "acceptable-use" });
    expect(result.content).toContain("# ");
    expect(result.content).toContain("Purpose");
    expect(result.content).toContain("Scope");
    expect(result.content).toContain("Enforcement");
  });

  it("should throw for an unknown policy type", async () => {
    const { generatePolicy } = await import("../../src/tools/generate.js");
    expect(() => generatePolicy({ policyType: "nonexistent" })).toThrow();
  });

  it("should include framework references when frameworks specified", async () => {
    const { generatePolicy } = await import("../../src/tools/generate.js");
    const result = generatePolicy({
      policyType: "access-control",
      frameworks: ["nist-csf"],
    });
    expect(result.frameworksApplied).toContain("nist-csf");
    expect(result.content).toContain("NIST");
  });

  it("should generate only specified sections when sections param provided", async () => {
    const { generatePolicy } = await import("../../src/tools/generate.js");
    const result = generatePolicy({
      policyType: "acceptable-use",
      sections: ["purpose", "scope"],
    });
    expect(result.sectionsGenerated).toContain("purpose");
    expect(result.sectionsGenerated).toContain("scope");
    expect(result.sectionsGenerated).not.toContain("enforcement");
  });

  it("should return warnings when org context is not set", async () => {
    const { generatePolicy } = await import("../../src/tools/generate.js");
    const result = generatePolicy({ policyType: "acceptable-use" });
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it("should produce valid markdown output", async () => {
    const { generatePolicy } = await import("../../src/tools/generate.js");
    const result = generatePolicy({ policyType: "incident-response" });
    expect(result.content).toMatch(/^# /m);
    expect(result.content).toMatch(/^## /m);
  });
});

describe("generate_policy_section", () => {
  it("should generate a single section", async () => {
    const { generatePolicySection } = await import("../../src/tools/generate.js");
    const result = generatePolicySection({
      policyType: "access-control",
      sectionId: "purpose",
    });
    expect(result.policyType).toBe("access-control");
    expect(result.sectionId).toBe("purpose");
    expect(result.content).toBeTruthy();
  });

  it("should throw for an invalid section ID", async () => {
    const { generatePolicySection } = await import("../../src/tools/generate.js");
    expect(() =>
      generatePolicySection({ policyType: "access-control", sectionId: "nonexistent" })
    ).toThrow();
  });
});
