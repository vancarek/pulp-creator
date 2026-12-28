import { describe, expect, it } from "vitest";

import { rowsFor, shadedRow } from "@/lib/column-stripes";

describe("column stripes", () => {
  it("shares the entries out between the columns", () => {
    expect(rowsFor(10, 4)).toBe(3);
    expect(rowsFor(0, 4)).toBe(1);
  });
  it("shades the same rows in every column", () => {
    const shaded = [0, 1, 2, 3, 4, 5].map((i) => shadedRow(i, 6, 2));
    expect(shaded).toEqual([false, true, false, false, true, false]);
  });
});
