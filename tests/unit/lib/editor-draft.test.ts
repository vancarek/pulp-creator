import { describe, expect, it } from "vitest";

import { createEditorDrafts } from "@/lib/editor-draft";

import { character } from "../fixtures";
import { memoryStorage } from "../memory-storage";

const from = character({ slug: "jan" });
const chosen = character({ slug: "jan", archetypeId: "seeker" });

describe("editor drafts", () => {
  it("brings back the choices and the step, with today's portrait", async () => {
    const drafts = createEditorDrafts(memoryStorage());
    await expect(drafts.load(from)).resolves.toBeNull();
    await drafts.save(from, { character: chosen, step: 2 });
    const portrait = "data:image/jpeg;base64,AAAA";
    await expect(drafts.load({ ...from, portrait })).resolves.toEqual({
      character: { ...chosen, portrait },
      step: 2,
    });
    await drafts.clear("jan");
    await expect(drafts.load(from)).resolves.toBeNull();
  });

  it("lapses once the character has changed", async () => {
    const drafts = createEditorDrafts(memoryStorage());
    await drafts.save(from, { character: chosen, step: 1 });
    await expect(drafts.load({ ...from, luck: 1 })).resolves.toBeNull();
  });

  it("ignores a record it can't read", async () => {
    const storage = memoryStorage();
    const drafts = createEditorDrafts(storage);
    await drafts.save(from, { character: chosen, step: 1 });
    const stored = await storage.get<object>("editor-draft:jan");
    await storage.set("editor-draft:jan", { ...stored, character: {} });
    await expect(drafts.load(from)).resolves.toBeNull();
  });
});
