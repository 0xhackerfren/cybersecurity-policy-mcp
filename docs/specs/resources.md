# Specification: MCP Resources

## Resource: policy://templates/{policyType}

### URI Pattern
`policy://templates/{policyType}` where policyType is a valid policy type ID.

### Response
Generated policy document as `text/markdown`. Invokes the same generation logic as `generate_policy` with default settings.

### Available Instances
- policy://templates/information-security
- policy://templates/acceptable-use
- policy://templates/access-control
- policy://templates/authentication
- policy://templates/incident-response
- policy://templates/data-classification
- policy://templates/data-retention
- policy://templates/change-management
- policy://templates/business-continuity
- policy://templates/vulnerability-management
- policy://templates/vendor-risk
- policy://templates/remote-work

---

## Resource: policy://frameworks/{frameworkId}

### URI Pattern
`policy://frameworks/{frameworkId}` where frameworkId is a valid framework ID.

### Response
Framework control list as `application/json` (same output as `get_framework_controls` with no filters).

### Available Instances
- policy://frameworks/nist-csf
- policy://frameworks/iso27001
- policy://frameworks/soc2
- policy://frameworks/cis-v8

---

## Future Resources (Not Yet Implemented)

The following resources are planned for a future release:

### policy://mappings/{frameworkId}/{policyType}
Framework-to-policy control mapping with section-level granularity.

### policy://examples/{policyType}
Example policy excerpts demonstrating high-quality policy language.
