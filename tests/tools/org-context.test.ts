import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "fs";
import path from "path";
import type { OrgContext } from "../../src/types/index.js";

const TEST_DIR = path.join(process.cwd(), ".policy-mcp-test");
const CONTEXT_FILE = path.join(TEST_DIR, "context.json");

describe("org_context", () => {
  beforeEach(() => {
    if (fs.existsSync(TEST_DIR)) {
      fs.rmSync(TEST_DIR, { recursive: true });
    }
  });

  afterEach(() => {
    if (fs.existsSync(TEST_DIR)) {
      fs.rmSync(TEST_DIR, { recursive: true });
    }
  });

  const sampleContext: OrgContext = {
    name: "Acme Corp",
    industry: "technology",
    size: "medium",
    techStack: ["AWS", "Node.js", "PostgreSQL"],
    complianceTargets: ["soc2", "nist-csf"],
  };

  it("should save org context to disk", async () => {
    const { setOrgContext } = await import("../../src/tools/org-context.js");
    const result = setOrgContext(sampleContext, TEST_DIR);
    expect(result.success).toBe(true);
    expect(fs.existsSync(CONTEXT_FILE)).toBe(true);
  });

  it("should retrieve saved context", async () => {
    const { setOrgContext, getOrgContext } = await import("../../src/tools/org-context.js");
    setOrgContext(sampleContext, TEST_DIR);
    const result = getOrgContext(TEST_DIR);
    expect(result.configured).toBe(true);
    expect(result.context).not.toBeNull();
    expect(result.context!.name).toBe("Acme Corp");
    expect(result.context!.industry).toBe("technology");
    expect(result.context!.complianceTargets).toEqual(["soc2", "nist-csf"]);
  });

  it("should return configured=false when no context exists", async () => {
    const { getOrgContext } = await import("../../src/tools/org-context.js");
    const result = getOrgContext(TEST_DIR);
    expect(result.configured).toBe(false);
    expect(result.context).toBeNull();
  });

  it("should overwrite existing context entirely", async () => {
    const { setOrgContext, getOrgContext } = await import("../../src/tools/org-context.js");
    setOrgContext(sampleContext, TEST_DIR);
    const newContext: OrgContext = {
      name: "NewCo",
      industry: "healthcare",
      size: "enterprise",
    };
    setOrgContext(newContext, TEST_DIR);
    const result = getOrgContext(TEST_DIR);
    expect(result.context!.name).toBe("NewCo");
    expect(result.context!.techStack).toBeUndefined();
  });
});
