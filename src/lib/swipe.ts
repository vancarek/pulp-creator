export type Point = { x: number; y: number };

/** A finger has to travel this far across to mean another page. */
const MIN_DISTANCE = 60;

/**
 * Which way a finger went: across far enough, and clearly more across than
 * down, so scrolling the sheet never turns its page.
 */
export function swipeDirection(
  from: Point,
  to: Point,
): "left" | "right" | null {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.abs(dx) < MIN_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) {
    return null;
  }
  return dx < 0 ? "left" : "right";
}
