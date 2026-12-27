import { describe, expect, it } from "vitest";

import { swipeDirection } from "@/lib/swipe";

const from = { x: 200, y: 300 };

describe("swipeDirection", () => {
  it("reads a finger going clearly across", () => {
    expect(swipeDirection(from, { x: 100, y: 320 })).toBe("left");
    expect(swipeDirection(from, { x: 320, y: 290 })).toBe("right");
  });

  it("ignores a short move and a scroll", () => {
    expect(swipeDirection(from, { x: 170, y: 300 })).toBeNull();
    expect(swipeDirection(from, { x: 100, y: 500 })).toBeNull();
  });
});
