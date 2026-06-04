import { describe, it, expect } from "vitest";

describe("createServer", () => {
  it("should create a server instance without errors", async () => {
    const { createServer } = await import("../../src/server.js");
    const server = createServer();
    expect(server).toBeDefined();
    expect(typeof server.connect).toBe("function");
  });

  it("should import all tool modules without errors", async () => {
    const modules = await Promise.all([
      import("../../src/tools/list-policies.js"),
      import("../../src/tools/list-frameworks.js"),
      import("../../src/tools/get-controls.js"),
      import("../../src/tools/org-context.js"),
      import("../../src/tools/generate.js"),
      import("../../src/tools/gap-analysis.js"),
      import("../../src/tools/crossrefs.js"),
      import("../../src/tools/validate.js"),
    ]);
    expect(modules).toHaveLength(8);
    expect(typeof modules[0].listPolicyTypes).toBe("function");
    expect(typeof modules[1].listFrameworks).toBe("function");
    expect(typeof modules[2].getFrameworkControls).toBe("function");
    expect(typeof modules[3].setOrgContext).toBe("function");
    expect(typeof modules[3].getOrgContext).toBe("function");
    expect(typeof modules[4].generatePolicy).toBe("function");
    expect(typeof modules[4].generatePolicySection).toBe("function");
    expect(typeof modules[5].gapAnalysis).toBe("function");
    expect(typeof modules[6].getPolicyCrossrefs).toBe("function");
    expect(typeof modules[7].validatePolicy).toBe("function");
  });
});
