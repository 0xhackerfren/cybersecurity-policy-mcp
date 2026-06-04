# Cybersecurity Policy MCP Server

[![CI](https://github.com/SuzuLabs/cybersecurity-policy-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/SuzuLabs/cybersecurity-policy-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

An MCP (Model Context Protocol) server that helps AI assistants generate comprehensive cybersecurity policy documentation aligned to industry compliance frameworks.

## Features

- Generate 12 types of cybersecurity policies with full section content
- Align policies to NIST CSF 2.0, ISO 27001:2022, SOC 2, and CIS Controls v8.1
- Run gap analysis to identify missing coverage against a framework
- Cross-reference policies to understand interdependencies
- Validate policy documents for structural completeness
- Customize output with organization context (industry, size, tech stack)

## Quick Start

```bash
git clone https://github.com/SuzuLabs/cybersecurity-policy-mcp.git
cd cybersecurity-policy-mcp
npm install
npm run build
```

## MCP Client Configuration

### Cursor

Add to your project's `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "cybersecurity-policy": {
      "command": "node",
      "args": ["./dist/src/index.js"]
    }
  }
}
```

### Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "cybersecurity-policy": {
      "command": "node",
      "args": ["/absolute/path/to/cybersecurity-policy-mcp/dist/src/index.js"]
    }
  }
}
```

## Tools

| Tool | Description |
|------|-------------|
| `list_policy_types` | List all 12 available policy types with descriptions and sections |
| `list_frameworks` | List supported compliance frameworks |
| `get_framework_controls` | Get controls for a framework, filterable by category or search |
| `set_org_context` | Configure organization details for personalized generation |
| `get_org_context` | Retrieve current organization context |
| `generate_policy` | Generate a complete policy document, optionally aligned to frameworks |
| `generate_policy_section` | Generate a specific section of a policy |
| `gap_analysis` | Identify compliance gaps given existing policies vs. a framework |
| `get_policy_crossrefs` | Show how a policy relates to and references other policies |
| `validate_policy` | Check a policy document for structural completeness |

## Supported Frameworks

Each framework includes a representative subset of controls for policy mapping and gap analysis:

| Framework | Version | Bundled Controls |
|-----------|---------|-----------------|
| NIST Cybersecurity Framework | 2.0 | 22 Categories, 47 Subcategories |
| ISO 27001 | 2022 (Annex A) | 4 Themes, 49 Controls |
| SOC 2 Trust Service Criteria | 2017 (Revised 2022) | 11 Categories, 36 Criteria |
| CIS Controls | v8.1 | 18 Control Groups, 32 Safeguards |

## Supported Policy Types

| Policy Type | ID |
|-------------|-----|
| Acceptable Use | `acceptable-use` |
| Access Control | `access-control` |
| Authentication | `authentication` |
| Business Continuity / Disaster Recovery | `business-continuity` |
| Change Management | `change-management` |
| Data Classification & Handling | `data-classification` |
| Data Retention | `data-retention` |
| Incident Response | `incident-response` |
| Information Security (top-level) | `information-security` |
| Remote Work / BYOD | `remote-work` |
| Vendor Risk Management | `vendor-risk` |
| Vulnerability Management | `vulnerability-management` |

## Usage Examples

**Generate an access control policy aligned to NIST CSF:**

```
Use the generate_policy tool with policyType "access-control" and frameworks ["nist-csf"]
```

**Run a SOC 2 gap analysis:**

```
Use the gap_analysis tool with frameworkId "soc2" and existingPolicies ["access-control", "incident-response", "authentication"]
```

**Set organization context for personalized policies:**

```
Use set_org_context with name "Acme Corp", industry "technology", size "medium", techStack ["AWS", "Node.js"], complianceTargets ["soc2", "nist-csf"]
```

## Development

```bash
npm install          # Install dependencies
npm run build        # Compile TypeScript
npm test             # Run test suite
npm run dev          # Watch mode for development
```

For architecture details, see [docs/architecture.md](docs/architecture.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

[MIT](LICENSE)

## Credits

Built using the [Codex-Automata](https://github.com/0xhackerfren/Codex-Automata) methodology.
