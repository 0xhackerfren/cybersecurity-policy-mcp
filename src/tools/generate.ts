import type {
  GeneratePolicyInput,
  GeneratePolicyOutput,
  GeneratePolicySectionInput,
  GeneratePolicySectionOutput,
} from "../types/tools.js";
import type { PolicyType, OrgContext } from "../types/index.js";
import policyTypesData from "../data/policy-types.json" with { type: "json" };
import mappingsData from "../data/mappings/index.json" with { type: "json" };
import { getOrgContext } from "./org-context.js";

const policyTypes = policyTypesData as PolicyType[];
const mappings = mappingsData as Record<string, Record<string, string[]>>;

function getDate(): string {
  return new Date().toISOString().split("T")[0];
}

function getOrgName(): { name: string; context: OrgContext | null; warnings: string[] } {
  const warnings: string[] = [];
  try {
    const result = getOrgContext();
    if (result.configured && result.context) {
      return { name: result.context.name, context: result.context, warnings };
    }
  } catch {
    // org context not available
  }
  warnings.push("Organization context not configured. Using placeholder values. Run set_org_context to personalize.");
  return { name: "[Organization Name]", context: null, warnings };
}

function generateSectionContent(
  policyType: PolicyType,
  sectionId: string,
  orgName: string,
  context: OrgContext | null,
  _frameworkRefs: string[]
): string {
  const industry = context?.industry || "[industry]";
  const size = context?.size || "[size]";

  switch (sectionId) {
    case "purpose":
      return `This ${policyType.name} establishes the requirements and guidelines for ${policyType.description.toLowerCase()} at ${orgName}. As a ${size} organization in the ${industry} sector, this policy supports the organization's commitment to protecting information assets and maintaining compliance with applicable regulations and standards.`;

    case "scope":
      return `This policy applies to all employees, contractors, temporary workers, and third-party personnel who access ${orgName}'s information systems, data, or facilities. It covers all information assets owned, leased, or managed by ${orgName}, including but not limited to hardware, software, networks, data, and cloud services.`;

    case "roles":
      return generateRolesContent(policyType, orgName);

    case "policy-statements":
      return generatePolicyStatements(policyType, orgName, context);

    case "procedures":
      return `Detailed procedures supporting this policy are maintained separately and reviewed quarterly. Key procedures include:\n\n1. Implementation procedures for new requirements\n2. Exception request and approval process\n3. Regular review and update cycle\n4. Training and awareness activities`;

    case "enforcement":
      return `Violations of this policy may result in disciplinary action, up to and including termination of employment or contract. ${orgName} reserves the right to audit compliance with this policy at any time. All personnel are required to report known or suspected violations to the Information Security team immediately.\n\nExceptions to this policy must be documented, approved by the CISO or designated authority, and reviewed at least annually.`;

    case "revision-history":
      return `| Version | Date | Author | Description |\n|---------|------|--------|-------------|\n| 1.0 | ${getDate()} | Information Security | Initial policy generation |`;

    case "related-documents":
      return `This policy should be read in conjunction with:\n\n- Information Security Policy\n- Related subordinate policies and procedures\n- Applicable regulatory requirements`;

    default:
      return `[Content for section "${sectionId}" to be developed]`;
  }
}

function generateRolesContent(policyType: PolicyType, orgName: string): string {
  const baseRoles = `| Role | Responsibility |
|------|----------------|
| Chief Information Security Officer (CISO) | Overall accountability for this policy; approves exceptions |
| Information Security Team | Day-to-day management and enforcement of this policy |
| IT Operations | Technical implementation of policy controls |
| Department Managers | Ensure team compliance; approve access within their areas |
| All Personnel | Comply with this policy; report violations or concerns |`;

  if (policyType.id === "incident-response") {
    return `${baseRoles}\n| Incident Response Team (IRT) | Lead incident detection, containment, and recovery |\n| Legal/Compliance | Advise on regulatory notification requirements |\n| Communications | Manage internal and external incident communications |`;
  }

  return baseRoles;
}

function generatePolicyStatements(policyType: PolicyType, orgName: string, context: OrgContext | null): string {
  const statementsMap: Record<string, string> = {
    "acceptable-use": `### General Use
- ${orgName} information systems are provided primarily for business purposes
- Limited personal use is permitted provided it does not interfere with work duties or violate this policy
- All use of ${orgName} systems is subject to monitoring

### Prohibited Activities
- Unauthorized access attempts to any system or data
- Installation of unauthorized software or hardware
- Sharing credentials or authentication tokens
- Circumventing security controls
- Using systems for illegal activities, harassment, or discrimination
- Storing sensitive data on unapproved personal devices or cloud services

### Data Handling
- Data must be handled according to the Data Classification Policy
- Sensitive data must not be transmitted over unencrypted channels
- Data must not be stored on unauthorized removable media`,

    "access-control": `### Principle of Least Privilege
- Access to information systems shall be granted based on the minimum permissions necessary to perform job functions
- All access must be formally requested, approved, and documented

### Access Provisioning
- New access requests require manager approval and verification of business need
- Privileged access requires additional approval from the CISO or designated authority
- Temporary or contractor access must have defined expiration dates

### Access Reviews
- Access rights shall be reviewed at least quarterly for privileged accounts
- All access shall be reviewed at least annually
- Access must be revoked within 24 hours of employment termination

### Account Management
- Each user must have a unique identifier; shared accounts are prohibited
- Service accounts must be inventoried and have designated owners
- Dormant accounts (inactive >45 days) shall be disabled automatically`,

    "authentication": `### Password Requirements
- Minimum 14 characters for standard accounts, 16 for privileged accounts
- Passwords must not be reused across the last 12 password changes
- Password managers are required for managing credentials

### Multi-Factor Authentication (MFA)
- MFA is required for all remote access
- MFA is required for all privileged/administrative access
- MFA is required for all externally-facing applications
- Approved MFA methods: hardware tokens, authenticator apps; SMS is not approved for sensitive systems

### Session Management
- Sessions shall timeout after 15 minutes of inactivity for sensitive systems
- Concurrent sessions shall be limited based on role requirements
- Session tokens must be invalidated upon logout`,

    "incident-response": `### Incident Classification
| Severity | Description | Response Time |
|----------|-------------|---------------|
| Critical (P1) | Active breach, data exfiltration, ransomware | Immediate (< 1 hour) |
| High (P2) | Confirmed compromise, significant vulnerability exploited | < 4 hours |
| Medium (P3) | Suspicious activity, potential indicator of compromise | < 24 hours |
| Low (P4) | Policy violation, minor security event | < 72 hours |

### Response Phases
1. **Preparation**: Maintain tools, runbooks, and team readiness
2. **Detection and Analysis**: Identify, validate, and classify incidents
3. **Containment**: Limit the scope and impact of the incident
4. **Eradication**: Remove the threat from the environment
5. **Recovery**: Restore systems and validate integrity
6. **Post-Incident Review**: Document lessons learned and improve controls

### Communication Requirements
- Critical/High incidents must be reported to executive leadership within 2 hours
- Regulatory notification timelines must be assessed for all confirmed breaches
- External communications require approval from Legal and Communications teams`,

    "data-classification": `### Classification Levels

| Level | Description | Examples |
|-------|-------------|----------|
| Public | No restrictions on disclosure | Marketing materials, public website content |
| Internal | For internal use only | Internal memos, org charts, general procedures |
| Confidential | Restricted to authorized personnel | Customer data, financial records, employee PII |
| Restricted | Highest sensitivity | Trade secrets, cryptographic keys, security configs |

### Handling Requirements by Level
- **Public**: No special handling required
- **Internal**: Must not be shared externally without authorization
- **Confidential**: Must be encrypted in transit and at rest; access logged
- **Restricted**: Must be encrypted at all times; access requires MFA; all access logged and reviewed`,

    "change-management": `### Change Types
- **Standard Changes**: Pre-approved, low-risk changes following documented procedures
- **Normal Changes**: Require CAB review and approval before implementation
- **Emergency Changes**: Bypass normal approval but require post-implementation review within 48 hours

### Change Process
1. Submit change request with business justification and risk assessment
2. Obtain appropriate approval based on change type and risk level
3. Test in non-production environment when applicable
4. Schedule implementation during approved maintenance windows
5. Execute change with rollback plan prepared
6. Validate success and update documentation
7. Close change record with outcome documentation`,

    "business-continuity": `### Recovery Objectives
- Recovery Time Objective (RTO): Maximum acceptable downtime per system criticality tier
- Recovery Point Objective (RPO): Maximum acceptable data loss per system criticality tier

| Tier | RTO | RPO | Examples |
|------|-----|-----|----------|
| Tier 1 (Critical) | 4 hours | 1 hour | Core business applications, authentication |
| Tier 2 (Important) | 24 hours | 4 hours | Email, collaboration tools |
| Tier 3 (Standard) | 72 hours | 24 hours | Development environments, archival systems |

### DR Testing
- Tabletop exercises conducted quarterly
- Technical recovery tests conducted semi-annually
- Full failover tests conducted annually
- Results documented and gaps remediated within 30 days`,

    "vulnerability-management": `### Scanning Requirements
- All internet-facing systems: Weekly automated scanning
- Internal systems: Monthly automated scanning
- Critical applications: Scan after each deployment
- Annual penetration testing of critical systems

### Remediation SLAs
| CVSS Score | Severity | Remediation Timeline |
|------------|----------|---------------------|
| 9.0-10.0 | Critical | 72 hours |
| 7.0-8.9 | High | 14 days |
| 4.0-6.9 | Medium | 30 days |
| 0.1-3.9 | Low | 90 days |

### Exception Process
- Exceptions must be documented with business justification
- Compensating controls must be identified and implemented
- Exceptions are reviewed monthly and expire after 90 days unless renewed`,

    "vendor-risk": `### Vendor Classification
- **Critical**: Vendors with access to sensitive data or critical systems
- **High**: Vendors providing essential services without direct data access
- **Standard**: Vendors with limited interaction and no sensitive data access

### Assessment Requirements
- Critical vendors: Full security assessment before onboarding; annual reassessment
- High vendors: Questionnaire-based assessment; biennial reassessment
- Standard vendors: Self-attestation; reassessment upon contract renewal

### Contractual Requirements
All vendor contracts must include:
- Data protection and confidentiality clauses
- Right-to-audit provisions
- Incident notification requirements (within 24 hours for critical vendors)
- Data return/destruction upon termination`,

    "data-retention": `### Retention Schedules
| Data Category | Retention Period | Legal Basis |
|---------------|-----------------|-------------|
| Financial records | 7 years | Tax/regulatory requirements |
| Employee records | Duration + 7 years | Employment law |
| Customer PII | Duration of relationship + 3 years | Privacy regulations |
| Security logs | Minimum 1 year | Security best practice |
| Email/communications | 3 years | Business records |
| Marketing data | Duration of consent | Privacy regulations |

### Disposal Methods
- Electronic data: Cryptographic erasure or NIST 800-88 compliant wiping
- Physical media: Cross-cut shredding or certified destruction
- Cloud data: Verification of deletion from all instances including backups`,

    "information-security": `### Information Security Governance
- ${orgName} shall maintain an information security program aligned with business objectives and risk tolerance
- The CISO is accountable for the overall security posture and reports to executive leadership at least quarterly
- An Information Security Steering Committee shall meet at least quarterly to review security strategy

### Security Principles
- **Confidentiality**: Information shall be accessible only to authorized individuals
- **Integrity**: Information and systems shall be protected from unauthorized modification
- **Availability**: Information and systems shall be available when needed by authorized users

### Policy Framework
- This policy serves as the top-level information security policy for ${orgName}
- All subordinate security policies must align with and support this policy
- All personnel must acknowledge and comply with the information security policy suite
- Policies shall be reviewed at least annually or when significant changes occur

### Risk Management
- Information security risks shall be identified, assessed, and treated in accordance with the organization's risk management framework
- Risk assessments shall be conducted at least annually and upon significant changes
- Residual risks exceeding acceptable levels require explicit executive acceptance`,

    "remote-work": `### Approved Remote Work Requirements
- Company-managed or approved endpoint with current security software
- Encrypted VPN connection for accessing internal resources
- Physical workspace that prevents unauthorized viewing of sensitive data
- Secure Wi-Fi (WPA3/WPA2 with strong passphrase); public Wi-Fi requires VPN

### Device Security
- Full-disk encryption required on all devices used for work
- Screen lock after 5 minutes of inactivity
- No storage of Confidential or Restricted data on personal devices without MDM enrollment
- Automatic security updates must remain enabled

### BYOD Requirements
- Personal devices must be enrolled in Mobile Device Management (MDM) if accessing corporate data
- ${orgName} reserves the right to remote wipe corporate data from personal devices
- Personal devices must meet minimum security standards (current OS, no jailbreak/root)`,
  };

  return statementsMap[policyType.id] || `${orgName} is committed to maintaining appropriate controls as defined in this policy. Specific requirements are detailed below based on organizational needs and applicable compliance frameworks.`;
}

export function generatePolicy(input: GeneratePolicyInput): GeneratePolicyOutput {
  const policyType = policyTypes.find((pt) => pt.id === input.policyType);
  if (!policyType) {
    throw new Error(
      `Unknown policy type: ${input.policyType}. Valid options: ${policyTypes.map((pt) => pt.id).join(", ")}`
    );
  }

  const { name: orgName, context, warnings } = getOrgName();
  const frameworks = input.frameworks || context?.complianceTargets || [];
  const allSections = [...policyType.requiredSections, ...policyType.optionalSections];
  const sectionsToGenerate = input.sections
    ? allSections.filter((s) => input.sections!.includes(s.id))
    : allSections;

  const frameworkRefs: string[] = [];
  for (const fwId of frameworks) {
    const fwMappings = mappings[fwId];
    if (fwMappings && fwMappings[policyType.id]) {
      frameworkRefs.push(...fwMappings[policyType.id].map((cid) => `${fwId}:${cid}`));
    }
  }

  let content = `# ${policyType.name}\n\n`;
  content += `**Organization:** ${orgName}\n`;
  content += `**Version:** 1.0\n`;
  content += `**Effective Date:** ${getDate()}\n`;
  content += `**Last Reviewed:** ${getDate()}\n`;
  if (frameworks.length > 0) {
    content += `**Framework Alignment:** ${frameworks.join(", ")}\n`;
  }
  content += `\n`;

  let sectionNum = 1;
  for (const section of sectionsToGenerate) {
    const sectionContent = generateSectionContent(policyType, section.id, orgName, context, frameworkRefs);
    content += `## ${sectionNum}. ${section.title}\n\n${sectionContent}\n\n`;
    sectionNum++;
  }

  if (frameworks.length > 0 && frameworkRefs.length > 0) {
    content += `---\n\n**Framework Control References:**\n\n`;
    for (const fwId of frameworks) {
      const fwMappings = mappings[fwId];
      if (fwMappings && fwMappings[policyType.id]) {
        const fwName = fwId === "nist-csf" ? "NIST CSF" : fwId === "iso27001" ? "ISO 27001" : fwId === "soc2" ? "SOC 2" : "CIS Controls v8";
        content += `- **${fwName}:** ${fwMappings[policyType.id].join(", ")}\n`;
      }
    }
  }

  return {
    policyType: policyType.id,
    policyName: policyType.name,
    content,
    frameworksApplied: frameworks,
    sectionsGenerated: sectionsToGenerate.map((s) => s.id),
    warnings,
  };
}

export function generatePolicySection(input: GeneratePolicySectionInput): GeneratePolicySectionOutput {
  const policyType = policyTypes.find((pt) => pt.id === input.policyType);
  if (!policyType) {
    throw new Error(
      `Unknown policy type: ${input.policyType}. Valid options: ${policyTypes.map((pt) => pt.id).join(", ")}`
    );
  }

  const allSections = [...policyType.requiredSections, ...policyType.optionalSections];
  const section = allSections.find((s) => s.id === input.sectionId);
  if (!section) {
    throw new Error(
      `Unknown section: ${input.sectionId}. Valid options for ${policyType.id}: ${allSections.map((s) => s.id).join(", ")}`
    );
  }

  const { name: orgName, context } = getOrgName();
  const frameworks = input.frameworks || context?.complianceTargets || [];

  const frameworkRefs: string[] = [];
  for (const fwId of frameworks) {
    const fwMappings = mappings[fwId];
    if (fwMappings && fwMappings[policyType.id]) {
      frameworkRefs.push(...fwMappings[policyType.id]);
    }
  }

  const content = generateSectionContent(policyType, input.sectionId, orgName, context, frameworkRefs);

  return {
    policyType: policyType.id,
    sectionId: input.sectionId,
    sectionTitle: section.title,
    content: `## ${section.title}\n\n${content}`,
    frameworkReferences: frameworkRefs,
  };
}
