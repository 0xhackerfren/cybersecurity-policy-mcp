import type { GapAnalysisInput, GapAnalysisOutput } from "../types/tools.js";
import type { GapItem, GapPriority } from "../types/index.js";
import { getFramework, FRAMEWORK_IDS } from "../data/framework-registry.js";
import mappingsData from "../data/mappings/index.json" with { type: "json" };
import policyTypesData from "../data/policy-types.json" with { type: "json" };

const mappings = mappingsData as Record<string, Record<string, string[]>>;
const policyNames: Record<string, string> = {};
for (const pt of policyTypesData) {
  policyNames[pt.id] = pt.name;
}

function determinePriority(controlId: string, frameworkId: string): GapPriority {
  if (frameworkId === "nist-csf") {
    if (controlId.startsWith("GV.PO") || controlId.startsWith("RS.") || controlId.startsWith("PR.AA")) return "critical";
    if (controlId.startsWith("GV.") || controlId.startsWith("DE.")) return "high";
    if (controlId.startsWith("ID.") || controlId.startsWith("PR.")) return "medium";
    return "low";
  }
  if (frameworkId === "iso27001") {
    if (controlId.startsWith("A.5.1") || controlId.startsWith("A.5.24")) return "critical";
    if (controlId.startsWith("A.5.15") || controlId.startsWith("A.8.")) return "high";
    return "medium";
  }
  if (frameworkId === "soc2") {
    if (controlId.startsWith("CC6") || controlId.startsWith("CC7")) return "critical";
    if (controlId.startsWith("CC1") || controlId.startsWith("CC8")) return "high";
    return "medium";
  }
  if (frameworkId === "cis-v8") {
    if (controlId.startsWith("CIS-17") || controlId.startsWith("CIS-5") || controlId.startsWith("CIS-6")) return "critical";
    if (controlId.startsWith("CIS-7") || controlId.startsWith("CIS-3")) return "high";
    return "medium";
  }
  return "medium";
}

export function gapAnalysis(input: GapAnalysisInput): GapAnalysisOutput {
  if (!FRAMEWORK_IDS.includes(input.frameworkId)) {
    throw new Error(
      `Unknown framework: ${input.frameworkId}. Valid options: ${FRAMEWORK_IDS.join(", ")}`
    );
  }
  const framework = getFramework(input.frameworkId);

  const frameworkMappings = mappings[input.frameworkId];
  if (!frameworkMappings) {
    throw new Error(`No mappings available for framework: ${input.frameworkId}`);
  }

  const coveredControlIds = new Set<string>();
  for (const policyId of input.existingPolicies) {
    const controlIds = frameworkMappings[policyId];
    if (controlIds) {
      for (const cid of controlIds) {
        coveredControlIds.add(cid);
      }
    }
  }

  const totalControls = framework.controls.length;
  const coveredControls = framework.controls.filter((c) => coveredControlIds.has(c.id)).length;
  const coveragePercentage = totalControls > 0 ? Math.round((coveredControls / totalControls) * 100 * 10) / 10 : 0;

  const gaps: GapItem[] = [];
  const uncoveredControls = framework.controls.filter((c) => !coveredControlIds.has(c.id));

  for (const control of uncoveredControls) {
    let recommendedPolicy = "";
    for (const [policyId, controlIds] of Object.entries(frameworkMappings)) {
      if (controlIds.includes(control.id)) {
        recommendedPolicy = policyId;
        break;
      }
    }

    if (!recommendedPolicy) {
      const cat = framework.categories.find((c) => c.id === control.categoryId);
      recommendedPolicy = "information-security";
      if (cat) {
        const catName = cat.name.toLowerCase();
        if (catName.includes("access") || catName.includes("identity")) recommendedPolicy = "access-control";
        else if (catName.includes("incident") || catName.includes("respond")) recommendedPolicy = "incident-response";
        else if (catName.includes("recover") || catName.includes("continuity")) recommendedPolicy = "business-continuity";
        else if (catName.includes("data") || catName.includes("confidentiality")) recommendedPolicy = "data-classification";
        else if (catName.includes("vulnerability") || catName.includes("risk assessment")) recommendedPolicy = "vulnerability-management";
        else if (catName.includes("supply chain") || catName.includes("vendor") || catName.includes("service provider")) recommendedPolicy = "vendor-risk";
        else if (catName.includes("change")) recommendedPolicy = "change-management";
      }
    }

    gaps.push({
      controlId: control.id,
      controlName: control.name,
      category: framework.categories.find((c) => c.id === control.categoryId)?.name || control.categoryId,
      recommendedPolicy,
      priority: determinePriority(control.id, input.frameworkId),
    });
  }

  gaps.sort((a, b) => {
    const priorityOrder: Record<GapPriority, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const recommendedPolicies = new Set<string>();
  for (const gap of gaps) {
    if (!input.existingPolicies.includes(gap.recommendedPolicy)) {
      recommendedPolicies.add(gap.recommendedPolicy);
    }
  }

  const recommendations = Array.from(recommendedPolicies).map(
    (policyId) => {
      const name = policyNames[policyId] || policyId;
      const relatedGaps = gaps.filter((g) => g.recommendedPolicy === policyId);
      const controlList = relatedGaps.slice(0, 3).map((g) => g.controlId).join(", ");
      return `Add a ${name} to cover ${relatedGaps.length} unmapped control(s) (${controlList}${relatedGaps.length > 3 ? ", ..." : ""})`;
    }
  );

  return {
    frameworkId: input.frameworkId,
    frameworkName: framework.name,
    totalControls,
    coveredControls,
    coveragePercentage,
    gaps,
    recommendations,
  };
}
