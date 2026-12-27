import { describe, expect, it } from "vitest";

import { isPulp } from "@/lib/pulp";

import { character } from "../fixtures";

describe("isPulp", () => {
  it("starts with an archetype", () => {
    expect(isPulp(character({ archetypeId: "seeker" }))).toBe(true);
    expect(isPulp(character({ archetypeId: null }))).toBe(false);
  });
});
