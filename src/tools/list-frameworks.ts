import type { ListFrameworksOutput } from "../types/tools.js";
import { listFrameworkSummaries } from "../data/framework-registry.js";

export function listFrameworks(): ListFrameworksOutput {
  return { frameworks: listFrameworkSummaries() };
}
