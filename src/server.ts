import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { listPolicyTypes } from "./tools/list-policies.js";
import { listFrameworks } from "./tools/list-frameworks.js";
import { getFrameworkControls } from "./tools/get-controls.js";
import { setOrgContext, getOrgContext } from "./tools/org-context.js";
import { generatePolicy, generatePolicySection } from "./tools/generate.js";
import { gapAnalysis } from "./tools/gap-analysis.js";
import { getPolicyCrossrefs } from "./tools/crossrefs.js";
import { validatePolicy } from "./tools/validate.js";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function createServer(): McpServer {
  const server = new McpServer({
    name: "cybersecurity-policy-mcp",
    version: "0.1.0",
  });

  // --- Tools ---

  server.tool(
    "list_policy_types",
    "List all available cybersecurity policy types with descriptions and required sections",
    {},
    async () => {
      try {
        const result = listPolicyTypes();
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${errorMessage(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "list_frameworks",
    "List all supported compliance frameworks (NIST CSF, ISO 27001, SOC 2, CIS Controls)",
    {},
    async () => {
      try {
        const result = listFrameworks();
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${errorMessage(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "get_framework_controls",
    "Get controls for a specific compliance framework, optionally filtered by category or search term",
    {
      frameworkId: z.string().describe("Framework ID: nist-csf, iso27001, soc2, or cis-v8"),
      categoryId: z.string().optional().describe("Filter by category ID (e.g., PR.AA for NIST CSF Protect)"),
      search: z.string().optional().describe("Search term to filter controls by name or description"),
    },
    async ({ frameworkId, categoryId, search }) => {
      try {
        const result = getFrameworkControls({ frameworkId, categoryId, search });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${errorMessage(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "set_org_context",
    "Configure organization details (name, industry, size) used in policy generation",
    {
      name: z.string().describe("Organization name"),
      industry: z.enum(["healthcare", "finance", "technology", "government", "manufacturing", "retail", "education", "other"]).describe("Industry sector"),
      size: z.enum(["small", "medium", "large", "enterprise"]).describe("Organization size"),
      techStack: z.array(z.string()).optional().describe("Key technologies in use"),
      complianceTargets: z.array(z.string()).optional().describe("Framework IDs the org targets (e.g., ['soc2', 'nist-csf'])"),
      customFields: z.record(z.string(), z.string()).optional().describe("Additional key-value pairs for template interpolation"),
    },
    async (params) => {
      try {
        const result = setOrgContext({
          name: params.name,
          industry: params.industry,
          size: params.size,
          techStack: params.techStack,
          complianceTargets: params.complianceTargets,
          customFields: params.customFields as Record<string, string> | undefined,
        });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${errorMessage(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "get_org_context",
    "Retrieve the current organization context configuration",
    {},
    async () => {
      try {
        const result = getOrgContext();
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${errorMessage(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "generate_policy",
    "Generate a complete cybersecurity policy document for a given type, optionally aligned to compliance frameworks",
    {
      policyType: z.string().describe("Policy type ID (e.g., acceptable-use, incident-response, access-control)"),
      frameworks: z.array(z.string()).optional().describe("Framework IDs to align with (defaults to org complianceTargets)"),
      sections: z.array(z.string()).optional().describe("Specific section IDs to generate (defaults to all)"),
    },
    async ({ policyType, frameworks, sections }) => {
      try {
        const result = generatePolicy({ policyType, frameworks, sections });
        return { content: [{ type: "text", text: result.content }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${errorMessage(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "generate_policy_section",
    "Generate a specific section of a policy document",
    {
      policyType: z.string().describe("Policy type ID"),
      sectionId: z.string().describe("Section ID (e.g., purpose, scope, policy-statements)"),
      frameworks: z.array(z.string()).optional().describe("Framework IDs for alignment"),
    },
    async ({ policyType, sectionId, frameworks }) => {
      try {
        const result = generatePolicySection({ policyType, sectionId, frameworks });
        return { content: [{ type: "text", text: result.content }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${errorMessage(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "gap_analysis",
    "Analyze compliance gaps by comparing existing policies against a framework's controls",
    {
      frameworkId: z.string().describe("Framework ID to analyze against (nist-csf, iso27001, soc2, cis-v8)"),
      existingPolicies: z.array(z.string()).describe("Array of policy type IDs the organization currently has"),
    },
    async ({ frameworkId, existingPolicies }) => {
      try {
        const result = gapAnalysis({ frameworkId, existingPolicies });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${errorMessage(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "get_policy_crossrefs",
    "Get cross-references showing how a policy type relates to other policies",
    {
      policyType: z.string().describe("Policy type ID"),
    },
    async ({ policyType }) => {
      try {
        const result = getPolicyCrossrefs({ policyType });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${errorMessage(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "validate_policy",
    "Validate a policy document for structural completeness against its type specification",
    {
      policyType: z.string().describe("Policy type ID to validate against"),
      content: z.string().describe("Policy content in Markdown to validate"),
    },
    async ({ policyType, content }) => {
      try {
        const result = validatePolicy({ policyType, content });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${errorMessage(error)}` }], isError: true };
      }
    }
  );

  // --- Resources ---

  server.resource(
    "policy-templates",
    new ResourceTemplate("policy://templates/{policyType}", { list: undefined }),
    { description: "Generated policy document for a given policy type" },
    async (uri, { policyType }) => {
      try {
        const result = generatePolicy({ policyType: policyType as string });
        return {
          contents: [{ uri: uri.href, text: result.content, mimeType: "text/markdown" }],
        };
      } catch (error) {
        return { contents: [{ uri: uri.href, text: `Error: ${errorMessage(error)}`, mimeType: "text/plain" }] };
      }
    }
  );

  server.resource(
    "framework-data",
    new ResourceTemplate("policy://frameworks/{frameworkId}", { list: undefined }),
    { description: "Framework control catalog" },
    async (uri, { frameworkId }) => {
      try {
        const result = getFrameworkControls({ frameworkId: frameworkId as string });
        return {
          contents: [{ uri: uri.href, text: JSON.stringify(result, null, 2), mimeType: "application/json" }],
        };
      } catch (error) {
        return { contents: [{ uri: uri.href, text: `Error: ${errorMessage(error)}`, mimeType: "text/plain" }] };
      }
    }
  );

  return server;
}
