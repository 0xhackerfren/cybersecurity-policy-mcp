import { describe, it, expect } from "vitest";
import type { FrameworkSummary, Control } from "../../src/types/index.js";

describe("list_frameworks", () => {
  it("should return all supported frameworks", async () => {
    const { listFrameworks } = await import("../../src/tools/list-frameworks.js");
    const result = listFrameworks();
    expect(result.frameworks).toHaveLength(4);
  });

  it("should include required fields for each framework", async () => {
    const { listFrameworks } = await import("../../src/tools/list-frameworks.js");
    const result = listFrameworks();
    for (const fw of result.frameworks) {
      expect(fw.id).toBeTruthy();
      expect(fw.name).toBeTruthy();
      expect(fw.version).toBeTruthy();
      expect(fw.controlCount).toBeGreaterThan(0);
      expect(fw.description).toBeTruthy();
    }
  });

  it("should include the four expected frameworks", async () => {
    const { listFrameworks } = await import("../../src/tools/list-frameworks.js");
    const result = listFrameworks();
    const ids = result.frameworks.map((fw) => fw.id);
    expect(ids).toContain("nist-csf");
    expect(ids).toContain("iso27001");
    expect(ids).toContain("soc2");
    expect(ids).toContain("cis-v8");
  });
});

describe("get_framework_controls", () => {
  it("should return controls for a valid framework", async () => {
    const { getFrameworkControls } = await import("../../src/tools/get-controls.js");
    const result = getFrameworkControls({ frameworkId: "nist-csf" });
    expect(result.frameworkId).toBe("nist-csf");
    expect(result.controls.length).toBeGreaterThan(0);
    expect(result.totalCount).toBeGreaterThan(0);
  });

  it("should throw for an unknown framework", async () => {
    const { getFrameworkControls } = await import("../../src/tools/get-controls.js");
    expect(() => getFrameworkControls({ frameworkId: "unknown" })).toThrow();
  });

  it("should filter by categoryId", async () => {
    const { getFrameworkControls } = await import("../../src/tools/get-controls.js");
    const result = getFrameworkControls({ frameworkId: "nist-csf", categoryId: "PR" });
    expect(result.controls.length).toBeGreaterThan(0);
    for (const ctrl of result.controls) {
      expect(ctrl.categoryId.startsWith("PR.")).toBe(true);
    }
  });

  it("should filter by search term", async () => {
    const { getFrameworkControls } = await import("../../src/tools/get-controls.js");
    const result = getFrameworkControls({ frameworkId: "nist-csf", search: "access" });
    expect(result.controls.length).toBeGreaterThan(0);
    for (const ctrl of result.controls) {
      const combined = `${ctrl.name} ${ctrl.description}`.toLowerCase();
      expect(combined).toContain("access");
    }
  });

  it("should include required fields for each control", async () => {
    const { getFrameworkControls } = await import("../../src/tools/get-controls.js");
    const result = getFrameworkControls({ frameworkId: "iso27001" });
    for (const ctrl of result.controls) {
      expect(ctrl.id).toBeTruthy();
      expect(ctrl.name).toBeTruthy();
      expect(ctrl.description).toBeTruthy();
      expect(ctrl.categoryId).toBeTruthy();
    }
  });
});
