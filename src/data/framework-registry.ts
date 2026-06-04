import type { Framework, FrameworkSummary } from "../types/index.js";
import nistCsf from "./frameworks/nist-csf.json" with { type: "json" };
import iso27001 from "./frameworks/iso27001.json" with { type: "json" };
import soc2 from "./frameworks/soc2.json" with { type: "json" };
import cisV8 from "./frameworks/cis-v8.json" with { type: "json" };

export const frameworkMap: Record<string, Framework> = {
  "nist-csf": nistCsf as Framework,
  "iso27001": iso27001 as Framework,
  "soc2": soc2 as Framework,
  "cis-v8": cisV8 as Framework,
};

export const FRAMEWORK_IDS = Object.keys(frameworkMap);

export function getFramework(id: string): Framework {
  const fw = frameworkMap[id];
  if (!fw) {
    throw new Error(`Unknown framework: ${id}. Valid options: ${FRAMEWORK_IDS.join(", ")}`);
  }
  return fw;
}

export function listFrameworkSummaries(): FrameworkSummary[] {
  return Object.values(frameworkMap).map((fw) => ({
    id: fw.id,
    name: fw.name,
    version: fw.version,
    controlCount: fw.controls.length,
    description: fw.description,
  }));
}
