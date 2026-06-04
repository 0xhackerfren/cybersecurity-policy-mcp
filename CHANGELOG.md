# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-06-04

### Added
- Initial release of the Cybersecurity Policy MCP Server
- 10 MCP tools: list_policy_types, list_frameworks, get_framework_controls, set_org_context, get_org_context, generate_policy, generate_policy_section, gap_analysis, get_policy_crossrefs, validate_policy
- 2 MCP resources: policy://templates/{policyType}, policy://frameworks/{frameworkId}
- 12 policy types covering common cybersecurity domains
- 4 compliance frameworks: NIST CSF 2.0, ISO 27001:2022, SOC 2, CIS Controls v8.1
- Framework-to-policy control mappings for gap analysis
- Cross-reference graph showing policy interdependencies
- File-based organization context persistence
- Full test suite (42 tests)
