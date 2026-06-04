/**
 * Tool input/output contracts for each MCP tool.
 */

import type {
  PolicyTypeSummary,
  FrameworkSummary,
  Control,
  OrgContext,
  GapReport,
  CrossReference,
  ValidationResult,
  GapPriority,
} from "./index.js";

// --- list_policy_types ---

export interface ListPolicyTypesOutput {
  policyTypes: PolicyTypeSummary[];
}

// --- list_frameworks ---

export interface ListFrameworksOutput {
  frameworks: FrameworkSummary[];
}

// --- get_framework_controls ---

export interface GetFrameworkControlsInput {
  frameworkId: string;
  categoryId?: string;
  search?: string;
}

export interface GetFrameworkControlsOutput {
  frameworkId: string;
  controls: Control[];
  totalCount: number;
}

// --- set_org_context ---

export type SetOrgContextInput = OrgContext;

export interface SetOrgContextOutput {
  success: boolean;
  message: string;
  context: OrgContext;
}

// --- get_org_context ---

export interface GetOrgContextOutput {
  configured: boolean;
  context: OrgContext | null;
  message: string;
}

// --- generate_policy ---

export interface GeneratePolicyInput {
  policyType: string;
  frameworks?: string[];
  sections?: string[];
}

export interface GeneratePolicyOutput {
  policyType: string;
  policyName: string;
  content: string;
  frameworksApplied: string[];
  sectionsGenerated: string[];
  warnings: string[];
}

// --- generate_policy_section ---

export interface GeneratePolicySectionInput {
  policyType: string;
  sectionId: string;
  frameworks?: string[];
}

export interface GeneratePolicySectionOutput {
  policyType: string;
  sectionId: string;
  sectionTitle: string;
  content: string;
  frameworkReferences: string[];
}

// --- gap_analysis ---

export interface GapAnalysisInput {
  frameworkId: string;
  existingPolicies: string[];
}

export type GapAnalysisOutput = GapReport;

// --- get_policy_crossrefs ---

export interface GetPolicyCrossrefsInput {
  policyType: string;
}

export type GetPolicyCrossrefsOutput = CrossReference;

// --- validate_policy ---

export interface ValidatePolicyInput {
  policyType: string;
  content: string;
}

export type ValidatePolicyOutput = ValidationResult;
