import type { ListPolicyTypesOutput } from "../types/tools.js";
import policyTypesData from "../data/policy-types.json" with { type: "json" };
import mappingsData from "../data/mappings/index.json" with { type: "json" };

const mappings = mappingsData as Record<string, Record<string, string[]>>;

export function listPolicyTypes(): ListPolicyTypesOutput {
  const policyTypes = policyTypesData
    .map((pt) => ({
      id: pt.id,
      name: pt.name,
      description: pt.description,
      requiredSections: pt.requiredSections.map((s) => s.id),
      frameworkMappings: Object.keys(mappings).filter(
        (fwId) => mappings[fwId][pt.id] && mappings[fwId][pt.id].length > 0
      ),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return { policyTypes };
}
