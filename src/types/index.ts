/**
 * Core type definitions for the cybersecurity policy MCP server.
 */

export type Industry =
  | "healthcare"
  | "finance"
  | "technology"
  | "government"
  | "manufacturing"
  | "retail"
  | "education"
  | "other";

export type OrgSize = "small" | "medium" | "large" | "enterprise";

export interface OrgContext {
  name: string;
  industry: Industry;
  size: OrgSize;
  techStack?: string[];
  complianceTargets?: string[];
  customFields?: Record<string, string>;
}

export interface SectionDef {
  id: string;
  title: string;
  description: string;
  required: boolean;
}

export interface PolicyType {
  id: string;
  name: string;
  description: string;
  requiredSections: SectionDef[];
  optionalSections: SectionDef[];
}

export interface PolicyTypeSummary {
  id: string;
  name: string;
  description: string;
  requiredSections: string[];
  frameworkMappings: string[];
}

export interface CrossReference {
  policyType: string;
  policyName: string;
  references: string[];
  referencedBy: string[];
}

export interface FrameworkSummary {
  id: string;
  name: string;
  version: string;
  controlCount: number;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  functionId?: string;
  functionName?: string;
}

export interface Control {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  category?: string;
}

export interface Framework {
  id: string;
  name: string;
  version: string;
  description: string;
  categories: Category[];
  controls: Control[];
}

export type MappingRelevance = "direct" | "supporting";

export interface ControlMapping {
  controlId: string;
  controlName: string;
  sectionId: string;
  relevance: MappingRelevance;
}

export interface PolicyFrameworkMapping {
  frameworkId: string;
  policyType: string;
  mappings: ControlMapping[];
}

export type GapPriority = "critical" | "high" | "medium" | "low";

export interface GapItem {
  controlId: string;
  controlName: string;
  category: string;
  recommendedPolicy: string;
  priority: GapPriority;
}

export interface GapReport {
  frameworkId: string;
  frameworkName: string;
  totalControls: number;
  coveredControls: number;
  coveragePercentage: number;
  gaps: GapItem[];
  recommendations: string[];
}

export interface ValidationResult {
  valid: boolean;
  score: number;
  missingRequired: string[];
  missingOptional: string[];
  warnings: string[];
  suggestions: string[];
}
