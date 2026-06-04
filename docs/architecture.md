# Architecture: Cybersecurity Policy MCP Server

## 1. System Overview

An MCP (Model Context Protocol) server that provides tools and resources for generating,
validating, and analyzing cybersecurity policy documentation. Designed to be composable
with document-output MCPs (e.g., word-document-server) and usable by any MCP-compatible client.

## 2. Bounded Contexts

### 2.1 Policy Generation
Generates complete or partial policy documents using programmatic section builders,
interpolated with organizational context and annotated with framework control references.

### 2.2 Framework Data
Provides structured access to compliance framework catalogs (controls, categories, mappings)
via a centralized framework registry.

### 2.3 Organization Context
Manages persistent org-specific configuration (name, industry, size, tech stack) stored
as JSON on the filesystem.

### 2.4 Gap Analysis
Compares an organization's existing policy coverage against framework requirements to
identify missing or incomplete policies.

### 2.5 Policy Validation
Checks generated or existing policies for structural completeness against the policy type specification.

### 2.6 Cross-Referencing
Maintains and queries the dependency graph between policy types.

## 3. MCP Tools

### 3.1 list_policy_types
- **Input**: None
- **Output**: Array of policy type objects (id, name, description, requiredSections)
- **Purpose**: Discovery of available policy types

### 3.2 list_frameworks
- **Input**: None
- **Output**: Array of framework objects (id, name, version, controlCount)
- **Purpose**: Discovery of supported compliance frameworks

### 3.3 get_framework_controls
- **Input**: frameworkId (required), categoryId (optional, supports prefix matching), search (optional)
- **Output**: Array of control objects (id, name, description, categoryId)
- **Purpose**: Browse/search specific framework controls

### 3.4 set_org_context
- **Input**: OrgContext object (name, industry, size, techStack, complianceTargets, customFields)
- **Output**: Confirmation with stored context summary
- **Purpose**: Configure org details used in policy generation

### 3.5 get_org_context
- **Input**: None
- **Output**: Current OrgContext or indication that none is set
- **Purpose**: Retrieve current org configuration

### 3.6 generate_policy
- **Input**: policyType (required), frameworks (optional array), sections (optional array)
- **Output**: Complete policy document in Markdown
- **Purpose**: Generate a full policy document with framework alignment

### 3.7 generate_policy_section
- **Input**: policyType (required), sectionId (required), frameworks (optional)
- **Output**: Single section content in Markdown
- **Purpose**: Generate or regenerate a specific section

### 3.8 gap_analysis
- **Input**: frameworkId (required), existingPolicies (array of policy type IDs)
- **Output**: GapReport (coverage stats, gap items with priorities, recommendations)
- **Purpose**: Identify compliance gaps

### 3.9 get_policy_crossrefs
- **Input**: policyType (required)
- **Output**: Cross-reference data (referencedBy, references with policy names)
- **Purpose**: Show inter-policy dependencies

### 3.10 validate_policy
- **Input**: policyType (required), content (Markdown string)
- **Output**: ValidationResult (valid, score, missingRequired, missingOptional, warnings, suggestions)
- **Purpose**: Check a policy document for structural completeness

## 4. MCP Resources

### 4.1 policy://templates/{policyType}
Generated policy document for a given policy type (returns Markdown).

### 4.2 policy://frameworks/{frameworkId}
Framework control catalog as structured JSON.

## 5. Data Model

### OrgContext
```
{
  name: string
  industry: "healthcare" | "finance" | "technology" | "government" | "manufacturing" | "retail" | "education" | "other"
  size: "small" | "medium" | "large" | "enterprise"
  techStack?: string[]
  complianceTargets?: string[]
  customFields?: Record<string, string>
}
```

### PolicyType
```
{
  id: string (kebab-case identifier)
  name: string (human-readable)
  description: string
  requiredSections: SectionDef[]
  optionalSections: SectionDef[]
}
```

### Framework
```
{
  id: string
  name: string
  version: string
  description: string
  categories: Category[]
  controls: Control[]
}
```

### Control
```
{
  id: string (e.g., "PR.AA-01" or "A.5.15")
  name: string
  description: string
  categoryId: string (matches a categories[].id value)
}
```

### GapReport
```
{
  frameworkId: string
  frameworkName: string
  totalControls: number
  coveredControls: number
  coveragePercentage: number
  gaps: GapItem[]
  recommendations: string[]
}
```

## 6. File System Layout (src/)

```
src/
  index.ts                 Entry point (stdio transport setup)
  server.ts                McpServer creation, tool/resource registration
  types/
    index.ts               Core type definitions
    tools.ts               Tool input/output contracts
  tools/
    list-policies.ts       list_policy_types implementation
    list-frameworks.ts     list_frameworks implementation
    get-controls.ts        get_framework_controls implementation
    org-context.ts         set_org_context + get_org_context (file-based persistence)
    generate.ts            generate_policy + generate_policy_section (programmatic content)
    gap-analysis.ts        gap_analysis implementation
    crossrefs.ts           get_policy_crossrefs implementation
    validate.ts            validate_policy implementation
  data/
    framework-registry.ts  Centralized framework loading and lookup
    frameworks/
      nist-csf.json        NIST CSF 2.0 (47 subcategory controls)
      iso27001.json        ISO 27001:2022 (49 Annex A controls)
      soc2.json            SOC 2 TSC (36 criteria)
      cis-v8.json          CIS Controls v8.1 (32 safeguards)
    mappings/
      index.json           Maps framework controls to policy types
    policy-types.json      Registry of all 12 policy types
    crossrefs.json         Cross-reference graph between policies
```

## 7. Persistence

Org context is stored in `.policy-mcp/context.json` in the current working directory.
This makes context portable and version-controllable.

## 8. Non-Goals (v0.1)

- No database dependency
- No external API calls (all data is bundled)
- No PDF/DOCX generation (delegates to companion MCPs)
- No real-time framework updates (data is versioned with releases)
- No user authentication
