import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "fs";
import path from "path";

const TEST_DIR = path.join(process.cwd(), ".policy-mcp-test");

describe("org-context + generate integration", () => {
  beforeAll(() => {
    if (fs.existsSync(TEST_DIR)) {
      fs.rmSync(TEST_DIR, { recursive: true });
    }
  });

  afterAll(() => {
    if (fs.existsSync(TEST_DIR)) {
      fs.rmSync(TEST_DIR, { recursive: true });
    }
  });

  it("should use org name in generated policy when context is set", async () => {
    const { setOrgContext } = await import("../../src/tools/org-context.js");
    const { generatePolicy } = await import("../../src/tools/generate.js");

    setOrgContext({
      name: "TestCorp Inc",
      industry: "technology",
      size: "medium",
      techStack: ["AWS", "Docker"],
      complianceTargets: ["nist-csf"],
    }, TEST_DIR);

    const defaultContextDir = path.join(process.cwd(), ".policy-mcp");
    const defaultContextFile = path.join(defaultContextDir, "context.json");

    if (!fs.existsSync(defaultContextDir)) {
      fs.mkdirSync(defaultContextDir, { recursive: true });
    }
    fs.writeFileSync(defaultContextFile, JSON.stringify({
      name: "TestCorp Inc",
      industry: "technology",
      size: "medium",
      techStack: ["AWS", "Docker"],
      complianceTargets: ["nist-csf"],
    }));

    try {
      const result = generatePolicy({ policyType: "acceptable-use" });
      expect(result.content).toContain("TestCorp Inc");
      expect(result.warnings.length).toBe(0);
      expect(result.content).toContain("medium");
      expect(result.content).toContain("technology");
    } finally {
      fs.unlinkSync(defaultContextFile);
    }
  });
});
