import type { ValidatePolicyInput, ValidatePolicyOutput } from "../types/tools.js";
import type { PolicyType } from "../types/index.js";
import policyTypesData from "../data/policy-types.json" with { type: "json" };

const policyTypes = policyTypesData as PolicyType[];

function extractHeadings(content: string): string[] {
  const headingRegex = /^#{1,3}\s+(?:\d+\.\s+)?(.+)$/gm;
  const headings: string[] = [];
  let match;
  while ((match = headingRegex.exec(content)) !== null) {
    headings.push(match[1].trim().toLowerCase());
  }
  return headings;
}

function sectionPresent(headings: string[], sectionTitle: string): boolean {
  const normalized = sectionTitle.toLowerCase();
  return headings.some(
    (h) => h.includes(normalized) || normalized.includes(h)
  );
}

export function validatePolicy(input: ValidatePolicyInput): ValidatePolicyOutput {
  const policyType = policyTypes.find((pt) => pt.id === input.policyType);
  if (!policyType) {
    throw new Error(
      `Unknown policy type: ${input.policyType}. Valid options: ${policyTypes.map((pt) => pt.id).join(", ")}`
    );
  }

  const headings = extractHeadings(input.content);
  const missingRequired: string[] = [];
  const missingOptional: string[] = [];
  const warnings: string[] = [];
  const suggestions: string[] = [];

  for (const section of policyType.requiredSections) {
    if (!sectionPresent(headings, section.title)) {
      missingRequired.push(section.id);
    }
  }

  for (const section of policyType.optionalSections) {
    if (!sectionPresent(headings, section.title)) {
      missingOptional.push(section.id);
    }
  }

  const placeholderRegex = /\{\{[^}]+\}\}/g;
  const placeholders = input.content.match(placeholderRegex);
  if (placeholders && placeholders.length > 0) {
    warnings.push(
      `Found ${placeholders.length} unreplaced placeholder(s): ${placeholders.slice(0, 3).join(", ")}${placeholders.length > 3 ? "..." : ""}`
    );
  }

  if (!input.content.toLowerCase().includes("framework") && !input.content.toLowerCase().includes("control")) {
    warnings.push("No framework control references found in the document");
  }

  const requiredWeight = 0.8;
  const optionalWeight = 0.2;
  const requiredScore = policyType.requiredSections.length > 0
    ? ((policyType.requiredSections.length - missingRequired.length) / policyType.requiredSections.length) * 100 * requiredWeight
    : 100 * requiredWeight;
  const optionalScore = policyType.optionalSections.length > 0
    ? ((policyType.optionalSections.length - missingOptional.length) / policyType.optionalSections.length) * 100 * optionalWeight
    : 100 * optionalWeight;
  const score = Math.round(requiredScore + optionalScore);

  const valid = missingRequired.length === 0;

  for (const sectionId of missingRequired) {
    const section = policyType.requiredSections.find((s) => s.id === sectionId);
    if (section) {
      suggestions.push(`Add a "${section.title}" section - ${section.description}`);
    }
  }

  for (const sectionId of missingOptional) {
    const section = policyType.optionalSections.find((s) => s.id === sectionId);
    if (section) {
      suggestions.push(`Consider adding a "${section.title}" section - ${section.description}`);
    }
  }

  return {
    valid,
    score,
    missingRequired,
    missingOptional,
    warnings,
    suggestions,
  };
}
