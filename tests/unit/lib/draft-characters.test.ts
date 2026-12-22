import { describe, expect, it } from "vitest";

import { parseCharacter } from "@/lib/character";
import { findSkill } from "@/lib/rules/skills";

// The keeper's draft sheets (not bundled yet): they must stay loadable while
// being filled in, so moving one up a directory publishes it as is.
const drafts = import.meta.glob<unknown>(
  "../../../src/data/characters/robocze/*.json",
  { import: "default", eager: true },
);

describe("draft characters", () => {
  it("has the four investigators to convert", () => {
    const slugs = Object.keys(drafts).map((p) => p.split("/").pop());
    expect(slugs.sort()).toEqual([
      "allan-cooper.json",
      "dave-fitch.json",
      "harvey-smith.json",
      "lawrence-oneal.json",
    ]);
  });

  it("each parses, matches its file name and uses known skills", () => {
    for (const [path, value] of Object.entries(drafts)) {
      const character = parseCharacter(value);
      expect(character, path).not.toBeNull();
      expect(path.endsWith(`/${character?.slug}.json`), path).toBe(true);
      expect(character?.origin, path).toBe("conversion");
      for (const skill of character?.skills ?? []) {
        // Either a skill the sheet prints or one written in by hand with a label.
        expect(
          findSkill(skill.id) !== undefined || Boolean(skill.label),
          `${path}: ${skill.id}`,
        ).toBe(true);
      }
    }
  });
});
