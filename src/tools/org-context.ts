import fs from "fs";
import path from "path";
import type { OrgContext } from "../types/index.js";
import type { SetOrgContextOutput, GetOrgContextOutput } from "../types/tools.js";

const DEFAULT_DIR = ".policy-mcp";
const CONTEXT_FILE = "context.json";

function getContextPath(baseDir: string): string {
  return path.join(baseDir, CONTEXT_FILE);
}

export function setOrgContext(context: OrgContext, baseDir?: string): SetOrgContextOutput {
  const dir = baseDir || path.join(process.cwd(), DEFAULT_DIR);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const filePath = getContextPath(dir);
  fs.writeFileSync(filePath, JSON.stringify(context, null, 2), "utf-8");

  return {
    success: true,
    message: `Organization context saved for "${context.name}" (${context.industry}, ${context.size})`,
    context,
  };
}

export function getOrgContext(baseDir?: string): GetOrgContextOutput {
  const dir = baseDir || path.join(process.cwd(), DEFAULT_DIR);
  const filePath = getContextPath(dir);

  if (!fs.existsSync(filePath)) {
    return {
      configured: false,
      context: null,
      message: "No organization context configured. Use set_org_context to configure.",
    };
  }

  const raw = fs.readFileSync(filePath, "utf-8");
  const context: OrgContext = JSON.parse(raw);

  return {
    configured: true,
    context,
    message: `Organization context loaded for "${context.name}"`,
  };
}
