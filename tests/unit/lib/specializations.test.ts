import { describe, expect, it } from "vitest";

import { findArchetype } from "@/lib/rules/archetypes";
import { specializationChoices } from "@/lib/rules/specializations";

describe("specializationChoices", () => {
  it("tells a free choice from a named one", () => {
    const choices = specializationChoices(findArchetype("mystic")!);
    expect(choices).toContainEqual({
      baseId: "nauka",
      any: false,
      fixed: ["astronomia"],
    });
    expect(choices).toContainEqual({
      baseId: "jezyk-obcy",
      any: true,
      fixed: [],
    });
  });
});
