import type { GetFrameworkControlsInput, GetFrameworkControlsOutput } from "../types/tools.js";
import { getFramework } from "../data/framework-registry.js";

export function getFrameworkControls(input: GetFrameworkControlsInput): GetFrameworkControlsOutput {
  const framework = getFramework(input.frameworkId);

  let controls = [...framework.controls];

  if (input.categoryId) {
    const categoryFilter = input.categoryId.toUpperCase();
    controls = controls.filter(
      (c) => c.categoryId.toUpperCase() === categoryFilter ||
             c.categoryId.toUpperCase().startsWith(categoryFilter + ".")
    );
  }

  if (input.search) {
    const searchLower = input.search.toLowerCase();
    controls = controls.filter(
      (c) =>
        c.name.toLowerCase().includes(searchLower) ||
        c.description.toLowerCase().includes(searchLower)
    );
  }

  return {
    frameworkId: input.frameworkId,
    controls,
    totalCount: controls.length,
  };
}
