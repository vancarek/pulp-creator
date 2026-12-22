import { describe, expect, it } from "vitest";

import { BUNDLED_FILES } from "@/lib/bundled-characters";
import { parseCharacter } from "@/lib/character";

describe("the keeper's bundled characters", () => {
  it("each file parses, and its slug is its file name", () => {
    for (const [path, value] of Object.entries(BUNDLED_FILES)) {
      const character = parseCharacter(value);
      expect(character, path).not.toBeNull();
      expect(path.endsWith(`/${character?.slug}.json`), path).toBe(true);
    }
  });
});
