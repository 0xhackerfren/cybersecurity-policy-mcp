import { describe, it, expect } from "vitest";
import type { ValidationResult } from "../../src/types/index.js";

describe("validate_policy", () => {
  const completePolicy = `# Acceptable Use Policy

**Organization:** Acme Corp
**Version:** 1.0

## 1. Purpose
This policy defines acceptable use of IT resources.

## 2. Scope
All employees, contractors, and third parties.

## 3. Roles and Responsibilities
IT Security team oversees enforcement.

## 4. Policy Statements
Users must not install unauthorized software.

## 5. Procedures
Report violations to the security team.

## 6. Enforcement
Violations may result in disciplinary action.

## 7. Related Documents
- Access Control Policy
- Data Classification Policy

## 8. Revision History
| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 1.0 | 2024-01-01 | Security Team | Initial version |
`;

  const incompletePolicy = `# Acceptable Use Policy

## 1. Purpose
This policy defines acceptable use of IT resources.

## 2. Scope
All employees.
`;

  it("should validate a complete policy as valid", async () => {
    const { validatePolicy } = await import("../../src/tools/validate.js");
    const result = validatePolicy({
      policyType: "acceptable-use",
      content: completePolicy,
    });
    expect(result.valid).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.missingRequired).toHaveLength(0);
  });

  it("should detect missing required sections", async () => {
    const { validatePolicy } = await import("../../src/tools/validate.js");
    const result = validatePolicy({
      policyType: "acceptable-use",
      content: incompletePolicy,
    });
    expect(result.valid).toBe(false);
    expect(result.missingRequired.length).toBeGreaterThan(0);
    expect(result.score).toBeLessThan(80);
  });

  it("should throw for an unknown policy type", async () => {
    const { validatePolicy } = await import("../../src/tools/validate.js");
    expect(() =>
      validatePolicy({ policyType: "nonexistent", content: "test" })
    ).toThrow();
  });

  it("should warn about unreplaced placeholders", async () => {
    const { validatePolicy } = await import("../../src/tools/validate.js");
    const policyWithPlaceholders = `# Access Control Policy

## 1. Purpose
{{org.name}} access control policy.

## 2. Scope
All {{org.name}} systems.

## 3. Roles and Responsibilities
Managed by {{org.name}} IT team.

## 4. Policy Statements
Access is based on least privilege.

## 5. Enforcement
Violations subject to action.

## 6. Revision History
| Version | Date | Author | Description |
|---------|------|--------|-------------|
| 1.0 | 2024-01-01 | Generated | Initial |
`;
    const result = validatePolicy({
      policyType: "access-control",
      content: policyWithPlaceholders,
    });
    expect(result.warnings.length).toBeGreaterThan(0);
    const hasPlaceholderWarning = result.warnings.some((w) =>
      w.toLowerCase().includes("placeholder")
    );
    expect(hasPlaceholderWarning).toBe(true);
  });

  it("should return suggestions for improvement", async () => {
    const { validatePolicy } = await import("../../src/tools/validate.js");
    const result = validatePolicy({
      policyType: "acceptable-use",
      content: incompletePolicy,
    });
    expect(result.suggestions.length).toBeGreaterThan(0);
  });
});
