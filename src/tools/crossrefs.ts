import type { GetPolicyCrossrefsInput, GetPolicyCrossrefsOutput } from "../types/tools.js";
import policyTypesData from "../data/policy-types.json" with { type: "json" };
import crossrefsData from "../data/crossrefs.json" with { type: "json" };

const crossrefs = crossrefsData as Record<string, { references: string[]; referencedBy: string[] }>;
const policyNames: Record<string, string> = {};
for (const pt of policyTypesData) {
  policyNames[pt.id] = pt.name;
}

export function getPolicyCrossrefs(input: GetPolicyCrossrefsInput): GetPolicyCrossrefsOutput {
  const data = crossrefs[input.policyType];
  if (!data) {
    throw new Error(
      `Unknown policy type: ${input.policyType}. Valid options: ${Object.keys(crossrefs).join(", ")}`
    );
  }

  return {
    policyType: input.policyType,
    policyName: policyNames[input.policyType] || input.policyType,
    references: data.references,
    referencedBy: data.referencedBy,
  };
}
