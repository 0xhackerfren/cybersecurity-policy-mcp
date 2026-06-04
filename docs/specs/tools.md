# Specification: MCP Tools

## Tool: list_policy_types

### Input Schema
No parameters required.

### Output
JSON array of policy type summaries:
```json
[
  {
    "id": "acceptable-use",
    "name": "Acceptable Use Policy",
    "description": "Defines acceptable and unacceptable use of organizational information systems",
    "requiredSections": ["purpose", "scope", "roles", "policy-statements", "enforcement", "revision-history"],
    "frameworkMappings": ["nist-csf", "iso27001", "soc2", "cis-v8"]
  }
]
```

### Behavior
- Returns all 12 policy types registered in the system
- Sorted alphabetically by name
- Always succeeds (no error conditions)

---

## Tool: list_frameworks

### Input Schema
No parameters required.

### Output
JSON array of framework summaries:
```json
[
  {
    "id": "nist-csf",
    "name": "NIST Cybersecurity Framework",
    "version": "2.0",
    "controlCount": 106,
    "description": "Outcome-based framework with 6 functions and 22 categories"
  }
]
```

### Behavior
- Returns all supported frameworks
- Always succeeds

---

## Tool: get_framework_controls

### Input Schema
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| frameworkId | string | yes | Framework identifier (nist-csf, iso27001, soc2, cis-v8) |
| categoryId | string | no | Filter by category identifier |
| search | string | no | Text search across control names and descriptions |

### Output
JSON array of controls matching the query:
```json
[
  {
    "id": "PR.AA",
    "name": "Identity Management, Authentication, and Access Control",
    "description": "Access to physical and logical assets is limited to authorized users...",
    "category": "Protect",
    "categoryId": "PR"
  }
]
```

### Behavior
- Returns error if frameworkId is not recognized
- categoryId filter is case-insensitive
- search performs substring match on name and description
- If both categoryId and search are provided, both filters apply (AND)

---

## Tool: set_org_context

### Input Schema
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | yes | Organization name |
| industry | enum | yes | One of: healthcare, finance, technology, government, manufacturing, retail, education, other |
| size | enum | yes | One of: small, medium, large, enterprise |
| techStack | string[] | no | Key technologies in use |
| complianceTargets | string[] | no | Framework IDs the org targets |
| customFields | object | no | Additional key-value pairs for template interpolation |

### Output
Confirmation text showing stored context.

### Behavior
- Persists context to `.policy-mcp/context.json` in CWD
- Creates `.policy-mcp/` directory if it does not exist
- Overwrites any existing context entirely (no merge)
- All subsequent generate/gap-analysis calls use this context

---

## Tool: get_org_context

### Input Schema
No parameters required.

### Output
Current org context as JSON, or message indicating no context is configured.

### Behavior
- Reads from `.policy-mcp/context.json`
- Returns structured JSON if context exists
- Returns informational message if file does not exist

---

## Tool: generate_policy

### Input Schema
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| policyType | string | yes | Policy type identifier |
| frameworks | string[] | no | Framework IDs to align with (defaults to org context complianceTargets) |
| sections | string[] | no | Specific section IDs to generate (defaults to all required + optional) |

### Output
Complete policy document in Markdown format.

### Behavior
- Loads the Handlebars template for the policy type
- Interpolates org context variables (name, industry, etc.)
- Injects framework control references into relevant sections
- If org context is not set, uses placeholder values and includes a warning
- If frameworks is empty and org context has no complianceTargets, generates without framework alignment
- If sections is specified, only generates those sections
- Returns error if policyType is not recognized

### Output Structure (Markdown)
```markdown
# {Policy Name}

**Organization:** {org.name}
**Version:** 1.0
**Effective Date:** {generation date}
**Last Reviewed:** {generation date}
**Framework Alignment:** {frameworks list}

## 1. Purpose
...

## 2. Scope
...

## 3. Roles and Responsibilities
...

## 4. Policy Statements
...

## 5. Procedures
...

## 6. Enforcement
...

## 7. Related Documents
...

## 8. Revision History
| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 1.0 | {date} | Generated | Initial policy generation |

---
**Framework Control References:**
- NIST CSF: PR.AA-01, PR.AA-02, ...
- ISO 27001: A.5.15, A.5.16, ...
```

---

## Tool: generate_policy_section

### Input Schema
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| policyType | string | yes | Policy type identifier |
| sectionId | string | yes | Section identifier |
| frameworks | string[] | no | Framework IDs for alignment |

### Output
Single section content in Markdown.

### Behavior
- Same as generate_policy but for a single section
- Returns error if policyType or sectionId is not recognized

---

## Tool: gap_analysis

### Input Schema
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| frameworkId | string | yes | Framework to analyze against |
| existingPolicies | string[] | yes | Array of policy type IDs the org currently has |

### Output
Structured gap report:
```json
{
  "frameworkId": "nist-csf",
  "frameworkName": "NIST Cybersecurity Framework 2.0",
  "totalControls": 106,
  "coveredControls": 72,
  "coveragePercentage": 67.9,
  "gaps": [
    {
      "controlId": "GV.SC",
      "controlName": "Cybersecurity Supply Chain Risk Management",
      "category": "Govern",
      "recommendedPolicy": "vendor-risk",
      "priority": "high"
    }
  ],
  "recommendations": [
    "Add a Vendor Risk Management policy to cover supply chain controls (GV.SC)",
    "Add a Vulnerability Management policy to cover risk assessment gaps (ID.RA)"
  ]
}
```

### Behavior
- Cross-references existingPolicies against framework mappings
- Calculates coverage percentage
- Identifies specific unmapped controls
- Generates prioritized recommendations
- Returns error if frameworkId is not recognized

---

## Tool: get_policy_crossrefs

### Input Schema
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| policyType | string | yes | Policy type identifier |

### Output
```json
{
  "policyType": "incident-response",
  "policyName": "Incident Response Plan",
  "references": ["data-classification", "access-control", "business-continuity"],
  "referencedBy": ["information-security", "vulnerability-management", "change-management"]
}
```

### Behavior
- Looks up the cross-reference graph for the specified policy type
- Returns both outgoing references and incoming references
- Returns error if policyType is not recognized

---

## Tool: validate_policy

### Input Schema
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| policyType | string | yes | Policy type identifier |
| content | string | yes | Policy content in Markdown to validate |

### Output
```json
{
  "valid": false,
  "score": 75,
  "missingRequired": ["enforcement", "revision-history"],
  "missingOptional": ["procedures"],
  "warnings": [
    "No framework control references found",
    "Organization name placeholder not replaced"
  ],
  "suggestions": [
    "Add an Enforcement section defining consequences for violations",
    "Add a Revision History table for change tracking"
  ]
}
```

### Behavior
- Parses Markdown headings to identify present sections
- Checks against required and optional sections for the policy type
- Checks for unreplaced placeholder patterns (e.g., `{{org.name}}`)
- Checks for framework control reference section
- Calculates a completeness score (0-100)
- Returns error if policyType is not recognized
