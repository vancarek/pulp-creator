import { describe, expect, it } from "vitest";

import { parseCharacter } from "@/lib/character";
import { DEMO_CHARACTERS } from "@/lib/demo-characters";
import { fromShareHash, SHARE_PREFIX, toShareHash } from "@/lib/share-link";

const character = parseCharacter(DEMO_CHARACTERS[0])!;

describe("share link", () => {
  it("carries the sheet, without the portrait", async () => {
    const hash = await toShareHash({
      ...character,
      portrait: "data:image/jpeg;base64,AAAA",
    });
    expect(hash).toMatch(/^#karta=[\w-]+$/);
    await expect(fromShareHash(hash)).resolves.toEqual({
      ...character,
      portrait: null,
    });
  });

  it("reads nothing from another or a broken hash", async () => {
    await expect(fromShareHash("")).resolves.toBeNull();
    await expect(fromShareHash(`${SHARE_PREFIX}zepsute`)).resolves.toBeNull();
  });
});
