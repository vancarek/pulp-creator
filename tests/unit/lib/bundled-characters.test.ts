import { describe, expect, it } from "vitest";

import { BUNDLED_FILES } from "@/lib/bundled-characters";
import { parseCharacter } from "@/lib/character";
import { findSkill } from "@/lib/rules/skills";

describe("the keeper's bundled characters", () => {
  it("each file parses, matches its file name and uses known skills", () => {
    for (const [path, value] of Object.entries(BUNDLED_FILES)) {
      const character = parseCharacter(value);
      expect(character, path).not.toBeNull();
      expect(path.endsWith(`/${character?.slug}.json`), path).toBe(true);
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
