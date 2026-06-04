# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in this project, please report it responsibly.

**Do not open a public GitHub issue for security vulnerabilities.**

Instead, please email security@suzulabs.com with:

1. A description of the vulnerability
2. Steps to reproduce
3. Potential impact
4. Suggested fix (if any)

We will acknowledge receipt within 48 hours and provide a timeline for a fix.

## Scope

This project is an MCP server that generates policy documentation. It:

- Does not handle authentication or user credentials
- Stores only organizational context data locally (`.policy-mcp/context.json`)
- Makes no network requests
- Has no database dependencies

Security concerns are most likely to involve:
- Unintended information disclosure through generated content
- Path traversal in file operations
- Dependency vulnerabilities
